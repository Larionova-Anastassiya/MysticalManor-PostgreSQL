import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.auth.*
import io.ktor.server.auth.jwt.*
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import com.auth0.jwt.JWT
import com.auth0.jwt.algorithms.Algorithm
import org.mindrot.jbcrypt.BCrypt
import kotlinx.serialization.Serializable
import java.sql.DriverManager
import java.util.Date

class ApiFailure(val status: HttpStatusCode, message: String): RuntimeException(message)
fun missing(): Nothing = throw ApiFailure(HttpStatusCode.NotFound,"Resource not found")
fun forbidden(): Nothing = throw ApiFailure(HttpStatusCode.Forbidden,"Not your resource")
fun ApplicationCall.id() = parameters["id"]?.toLongOrNull()?.takeIf { it>0 } ?: throw IllegalArgumentException("Invalid ID")
fun ApplicationCall.uid() = principal<JWTPrincipal>()!!.payload.subject!!.toLong()
fun ApplicationCall.owned(): Long = id().also { Accounts.own(uid(),it) }
fun ApplicationCall.attempt(): PuzzleView = (CursedPaintingDB.attempt(id()) ?: missing()).also { Accounts.own(uid(),it.playerId) }
@Serializable data class Credentials(val username:String,val password:String)
@Serializable data class Username(val username:String)
@Serializable data class PasswordChange(val currentPassword:String,val newPassword:String)
@Serializable data class ProfileInput(val bio:String)
@Serializable data class UserInfo(val id:Long,val username:String,val bio:String)
@Serializable data class Token(val accessToken:String)
@Serializable data class GuildInput(val name:String,val description:String)
@Serializable data class GuildView(val id:Long,val name:String,val description:String,val ownerId:Long)
@Serializable data class Membership(val playerId:Long)
object Accounts {
    private val algorithm=Algorithm.HMAC256((System.getenv("JWT_SECRET") ?: error("JWT_SECRET required")).also { require(it.length>=32) })
    val verifier=JWT.require(algorithm).withIssuer("mystical-manor").withAudience("manor-web").build()
    fun db()=DriverManager.getConnection("jdbc:postgresql://${System.getenv("DB_HOST") ?: "db"}:${System.getenv("DB_PORT") ?: "5432"}/${System.getenv("DB_NAME")}",System.getenv("DB_USER"),System.getenv("DB_PASSWORD"))
    fun exec(sql:String,vararg args:Any):Int=db().use { c -> c.prepareStatement(sql).use { s -> args.forEachIndexed { i,v -> s.setObject(i+1,v) }; s.executeUpdate() } }
    fun <T> query(sql:String,vararg args:Any,read:(java.sql.ResultSet)->T):List<T> = db().use { c -> c.prepareStatement(sql).use { s -> args.forEachIndexed { i,v -> s.setObject(i+1,v) }; s.executeQuery().use { r -> buildList { while(r.next()) add(read(r)) } } } }
    fun initialize() {
        db().use { c -> c.createStatement().use { s ->
            s.execute("CREATE TABLE IF NOT EXISTS users(id BIGSERIAL PRIMARY KEY,username VARCHAR(40) UNIQUE NOT NULL,password_hash TEXT NOT NULL,token_version INT NOT NULL DEFAULT 0)")
            s.execute("CREATE TABLE IF NOT EXISTS profiles(user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,bio TEXT NOT NULL DEFAULT '')")
            s.execute("ALTER TABLE players ADD COLUMN IF NOT EXISTS user_id BIGINT REFERENCES users(id) ON DELETE CASCADE")
            s.execute("CREATE TABLE IF NOT EXISTS guilds(id BIGSERIAL PRIMARY KEY,owner_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,name VARCHAR(80) UNIQUE NOT NULL,description TEXT NOT NULL)")
            s.execute("CREATE TABLE IF NOT EXISTS guild_memberships(guild_id BIGINT REFERENCES guilds(id) ON DELETE CASCADE,player_id BIGINT REFERENCES players(id) ON DELETE CASCADE,PRIMARY KEY(guild_id,player_id))")
        } }
        // Seed only once, transactionally. No extra marker table.
        db().use { c -> c.autoCommit=false; try { c.createStatement().use { s ->
            s.execute("SELECT pg_advisory_xact_lock(482911)")
            val seeded=s.executeQuery("SELECT EXISTS(SELECT 1 FROM users)").use { it.next();it.getBoolean(1) }
            if(!seeded) {
                val hash=BCrypt.hashpw(System.getenv("DEMO_PASSWORD") ?: error("DEMO_PASSWORD required"),BCrypt.gensalt(12))
                for(i in 1..10) {
                    val uid=c.prepareStatement("INSERT INTO users(username,password_hash) VALUES(?,?) RETURNING id").use { q -> q.setString(1,"demo$i");q.setString(2,hash);q.executeQuery().use { it.next();it.getLong(1) } }
                    s.executeUpdate("INSERT INTO profiles VALUES($uid,'Resident of the manor')")
                    val pid=s.executeQuery("INSERT INTO players(user_id,name,character_class,health,max_health,gold,room) VALUES($uid,'Hero $i','Artist',100,100,10,'Gallery') RETURNING id").use { it.next();it.getLong(1) }
                    s.executeUpdate("INSERT INTO inventory VALUES($pid,'Magic Brush')")
                    s.executeUpdate("INSERT INTO paintings VALUES($pid,'The Starry Night')")
                    val painting=s.executeQuery("SELECT id FROM painting_catalog WHERE title='The Starry Night'").use { it.next();it.getLong(1) }
                    s.executeUpdate("INSERT INTO puzzle_attempts(player_id,painting_id,secret) VALUES($pid,$painting,'SUN,MOON,STAR')")
                    val gid=s.executeQuery("INSERT INTO guilds(owner_id,name,description) VALUES($uid,'Arcane Circle $i','Explorers of enchanted art') RETURNING id").use { it.next();it.getLong(1) }
                    s.executeUpdate("INSERT INTO guild_memberships VALUES($gid,$pid)")
                }
                for(i in 3..10) s.executeUpdate("INSERT INTO painting_catalog(title,description,difficulty,reward_gold,reward_xp) VALUES('Arcane Canvas $i','A mysterious canvas',$i,15,20) ON CONFLICT DO NOTHING")
                s.executeUpdate("INSERT INTO guild_memberships SELECT g.id,p.id FROM guilds g CROSS JOIN players p WHERE g.name='Arcane Circle 1' AND p.name='Hero 2' ON CONFLICT DO NOTHING")
                s.executeUpdate("UPDATE players SET user_id=(SELECT id FROM users WHERE username='demo1') WHERE user_id IS NULL")
            }
        }; c.commit() } catch(e:Exception){c.rollback();throw e} }
    }
    fun own(uid:Long,pid:Long) { if(query("SELECT 1 FROM players WHERE id=? AND user_id=?",pid,uid){it.getInt(1)}.isEmpty()) missing() }
    fun valid(subject:String?,version:Int?):Boolean = subject?.toLongOrNull()?.let { id -> query("SELECT token_version FROM users WHERE id=?",id){it.getInt(1)}.firstOrNull()?.let { it==version } } ?: false
    fun info(id:Long)=query("SELECT u.id,u.username,COALESCE(p.bio,'') FROM users u LEFT JOIN profiles p ON p.user_id=u.id WHERE u.id=?",id){UserInfo(it.getLong(1),it.getString(2),it.getString(3))}.firstOrNull() ?: missing()
    fun checkName(name:String) { require(name.matches(Regex("[A-Za-z0-9_]{3,40}"))) { "Username: 3–40 letters, digits or underscore" } }
    fun checkPassword(p:String) { require(p.length>=8 && p.toByteArray().size<=72) { "Password: at least 8 characters, maximum 72 UTF-8 bytes" } }
    fun signup(req:Credentials):UserInfo { checkName(req.username);checkPassword(req.password); val hash=BCrypt.hashpw(req.password,BCrypt.gensalt(12)); val id=db().use { c -> c.autoCommit=false; try { val id=c.prepareStatement("INSERT INTO users(username,password_hash) VALUES(?,?) RETURNING id").use { s -> s.setString(1,req.username);s.setString(2,hash);s.executeQuery().use { it.next();it.getLong(1) } }; c.prepareStatement("INSERT INTO profiles(user_id) VALUES(?)").use { it.setLong(1,id);it.executeUpdate() };c.commit();id } catch(e:Exception){c.rollback();throw e} };return info(id) }
    fun login(req:Credentials):Token { val row=query("SELECT id,password_hash,token_version FROM users WHERE username=?",req.username){Triple(it.getLong(1),it.getString(2),it.getInt(3))}.firstOrNull(); if(row==null || req.password.toByteArray().size>72 || !BCrypt.checkpw(req.password,row.second)) throw ApiFailure(HttpStatusCode.Unauthorized,"Invalid credentials"); return Token(JWT.create().withIssuer("mystical-manor").withAudience("manor-web").withSubject(row.first.toString()).withClaim("version",row.third).withExpiresAt(Date(System.currentTimeMillis()+15*60*1000)).sign(algorithm)) }
    fun guilds()=query("SELECT id,name,description,owner_id FROM guilds ORDER BY id"){GuildView(it.getLong(1),it.getString(2),it.getString(3),it.getLong(4))}
    fun guild(id:Long)=guilds().firstOrNull { it.id==id } ?: missing()
    fun guildOwner(id:Long,uid:Long){if(guild(id).ownerId!=uid) forbidden()}
    fun checkGuild(g:GuildInput){require(g.name.isNotBlank() && g.name.length<=80 && g.description.length<=1000)}
}
fun Route.accountRoutes(){
    post("/api/auth/signup"){call.respond(HttpStatusCode.Created,Accounts.signup(call.receive<Credentials>()))}
    post("/api/auth/login"){call.respond(Accounts.login(call.receive<Credentials>()))}
    get("/api/guilds"){call.respond(Accounts.guilds())}
    get("/api/guilds/{id}"){call.respond(Accounts.guild(call.id()))}
    authenticate("jwt") {
        get("/api/me"){call.respond(Accounts.info(call.uid()))}
        patch("/api/me"){val req=call.receive<Username>();Accounts.checkName(req.username);Accounts.exec("UPDATE users SET username=? WHERE id=?",req.username,call.uid());call.respond(Accounts.info(call.uid()))}
        post("/api/me/password"){val req=call.receive<PasswordChange>();Accounts.checkPassword(req.newPassword);Accounts.login(Credentials(Accounts.info(call.uid()).username,req.currentPassword));Accounts.exec("UPDATE users SET password_hash=?,token_version=token_version+1 WHERE id=?",BCrypt.hashpw(req.newPassword,BCrypt.gensalt(12)),call.uid());call.respond(HttpStatusCode.NoContent)}
        delete("/api/me"){Accounts.exec("DELETE FROM users WHERE id=?",call.uid());call.respond(HttpStatusCode.NoContent)}
        get("/api/profile"){if(Accounts.query("SELECT 1 FROM profiles WHERE user_id=?",call.uid()){it.getInt(1)}.isEmpty()) missing();call.respond(Accounts.info(call.uid()))}
        post("/api/profile"){val req=call.receive<ProfileInput>();require(req.bio.length<=1000);Accounts.exec("INSERT INTO profiles VALUES(?,?)",call.uid(),req.bio);call.respond(HttpStatusCode.Created,Accounts.info(call.uid()))}
        put("/api/profile"){val req=call.receive<ProfileInput>();require(req.bio.length<=1000);if(Accounts.exec("UPDATE profiles SET bio=? WHERE user_id=?",req.bio,call.uid())==0) missing();call.respond(Accounts.info(call.uid()))}
        delete("/api/profile"){if(Accounts.exec("DELETE FROM profiles WHERE user_id=?",call.uid())==0) missing();call.respond(HttpStatusCode.NoContent)}
    }
}
fun Route.guildRoutes(){
    post("/api/guilds"){val g=call.receive<GuildInput>();Accounts.checkGuild(g);val id=Accounts.query("INSERT INTO guilds(owner_id,name,description) VALUES(?,?,?) RETURNING id",call.uid(),g.name,g.description){it.getLong(1)}.single();call.respond(HttpStatusCode.Created,Accounts.guild(id))}
    put("/api/guilds/{id}"){val id=call.id();Accounts.guildOwner(id,call.uid());val g=call.receive<GuildInput>();Accounts.checkGuild(g);Accounts.exec("UPDATE guilds SET name=?,description=? WHERE id=?",g.name,g.description,id);call.respond(Accounts.guild(id))}
    delete("/api/guilds/{id}"){val id=call.id();Accounts.guildOwner(id,call.uid());Accounts.exec("DELETE FROM guilds WHERE id=?",id);call.respond(HttpStatusCode.NoContent)}
    get("/api/guilds/{id}/members"){Accounts.guild(call.id());call.respond(Accounts.query("SELECT player_id FROM guild_memberships WHERE guild_id=? ORDER BY player_id",call.id()){it.getLong(1)})}
    post("/api/guilds/{id}/members"){val req=call.receive<Membership>();Accounts.own(call.uid(),req.playerId);Accounts.guild(call.id());Accounts.exec("INSERT INTO guild_memberships VALUES(?,?)",call.id(),req.playerId);call.respond(HttpStatusCode.Created,req)}
    delete("/api/guilds/{id}/members/{playerId}"){val pid=call.parameters["playerId"]?.toLongOrNull() ?: throw IllegalArgumentException("Invalid player ID");Accounts.own(call.uid(),pid);if(Accounts.exec("DELETE FROM guild_memberships WHERE guild_id=? AND player_id=?",call.id(),pid)==0) missing();call.respond(HttpStatusCode.NoContent)}
}
