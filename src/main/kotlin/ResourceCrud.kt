import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.request.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import kotlinx.serialization.Serializable

@Serializable data class NamedResource(val name: String)
@Serializable data class CatalogInput(val title:String,val description:String,val difficulty:Int,val rewardGold:Int,val rewardXp:Int)

fun initializeResourceCrud() {
    Accounts.exec("ALTER TABLE painting_catalog ADD COLUMN IF NOT EXISTS owner_id BIGINT REFERENCES users(id) ON DELETE SET NULL")
}
private fun CatalogInput.validate() {
    require(title.isNotBlank() && title.length<=100 && description.length<=2000 && difficulty in 1..10 && rewardGold in 0..1000 && rewardXp in 0..1000) { "Invalid painting details" }
}
private fun ApplicationCall.catalogOwner(): Long = id().also { id ->
    if (Accounts.query("SELECT 1 FROM painting_catalog WHERE id=? AND owner_id=?",id,uid()){it.getInt(1)}.isEmpty()) forbidden()
}
fun Route.resourceCrudRoutes() {
    // Only fixed, developer-defined SQL identifiers are interpolated.
    for ((resource,table,column) in listOf(Triple("inventory","inventory","item"),Triple("paintings","paintings","title"))) {
        route("/api/players/{id}/$resource") {
            post {
                val pid=call.owned(); val req=call.receive<NamedResource>(); require(req.name.isNotBlank() && req.name.length<=100)
                Accounts.exec("INSERT INTO $table(player_id,$column) VALUES(?,?)",pid,req.name)
                call.respond(HttpStatusCode.Created,req)
            }
            route("/{name}") {
                get {
                    val pid=call.owned(); val name=call.parameters["name"] ?: missing()
                    if(Accounts.query("SELECT 1 FROM $table WHERE player_id=? AND $column=?",pid,name){it.getInt(1)}.isEmpty()) missing()
                    call.respond(NamedResource(name))
                }
                put {
                    val pid=call.owned(); val name=call.parameters["name"] ?: missing(); val req=call.receive<NamedResource>(); require(req.name.isNotBlank() && req.name.length<=100)
                    if(Accounts.exec("UPDATE $table SET $column=? WHERE player_id=? AND $column=?",req.name,pid,name)==0) missing()
                    call.respond(req)
                }
                delete {
                    val pid=call.owned(); val name=call.parameters["name"] ?: missing()
                    if(Accounts.exec("DELETE FROM $table WHERE player_id=? AND $column=?",pid,name)==0) missing()
                    call.respond(HttpStatusCode.NoContent)
                }
            }
        }
    }
    post("/api/paintings") {
        val p=call.receive<CatalogInput>(); p.validate()
        val id=Accounts.query("INSERT INTO painting_catalog(title,description,difficulty,reward_gold,reward_xp,owner_id) VALUES(?,?,?,?,?,?) RETURNING id",p.title,p.description,p.difficulty,p.rewardGold,p.rewardXp,call.uid()){it.getLong(1)}.single()
        call.respond(HttpStatusCode.Created,CursedPaintingDB.painting(id) ?: missing())
    }
    put("/api/paintings/{id}") {
        val id=call.catalogOwner(); val p=call.receive<CatalogInput>(); p.validate()
        // Existing attempts retain the original painting identity; prohibit editing once used.
        if(Accounts.exec("UPDATE painting_catalog SET title=?,description=?,difficulty=?,reward_gold=?,reward_xp=? WHERE id=? AND owner_id=? AND NOT EXISTS(SELECT 1 FROM puzzle_attempts WHERE painting_id=?)",p.title,p.description,p.difficulty,p.rewardGold,p.rewardXp,id,call.uid(),id)==0) throw ApiFailure(HttpStatusCode.Conflict,"Painting already used")
        call.respond(CursedPaintingDB.painting(id) ?: missing())
    }
    delete("/api/paintings/{id}") {
        val id=call.catalogOwner(); Accounts.exec("DELETE FROM painting_catalog WHERE id=? AND owner_id=?",id,call.uid()); call.respond(HttpStatusCode.NoContent)
    }
}
