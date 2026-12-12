import io.ktor.server.application.*
import io.ktor.server.request.*
import kotlinx.serialization.Serializable

@Serializable data class GalleryPage(val count:Int,val page:Int,val pageSize:Int,val results:List<PaintingInfo>)
// Validate query parameters and whitelist SQL ordering; values use prepared statements.
fun galleryPage(call:ApplicationCall):GalleryPage {
    val q=call.request.queryParameters
    val search=q["search"] ?: ""
    require(search.length<=100) { "Search too long" }
    val difficulty=q["difficulty"] ?: "all"
    require(difficulty in listOf("all","easy","hard")) { "Invalid difficulty" }
    val order=when(q["ordering"] ?: "title") {
        "title" -> "title ASC, id ASC"
        "-title" -> "title DESC, id ASC"
        "difficulty" -> "difficulty ASC, id ASC"
        "-reward" -> "reward_gold DESC, id ASC"
        else -> throw IllegalArgumentException("Invalid ordering")
    }
    fun number(key:String,default:Int,max:Int):Int = (q[key]?.let { it.toIntOrNull() ?: throw IllegalArgumentException("Invalid $key") } ?: default).also { require(it in 1..max) { "Invalid $key" } }
    val page=number("page",1,100000); val size=number("pageSize",4,50)
    val where="WHERE (strpos(lower(title),lower(?))>0 OR strpos(lower(description),lower(?))>0 OR ?='')" + when(difficulty){"easy"->" AND difficulty<=3";"hard"->" AND difficulty>3";else->""}
    val count=Accounts.query("SELECT count(*) FROM painting_catalog $where",search,search,search){it.getInt(1)}.single()
    val rows=Accounts.query("SELECT id,title,description,difficulty,reward_gold,reward_xp FROM painting_catalog $where ORDER BY $order LIMIT ? OFFSET ?",search,search,search,size,(page-1)*size){PaintingInfo(it.getLong(1),it.getString(2),it.getString(3),it.getInt(4),it.getInt(5),it.getInt(6))}
    return GalleryPage(count,page,size,rows)
}
