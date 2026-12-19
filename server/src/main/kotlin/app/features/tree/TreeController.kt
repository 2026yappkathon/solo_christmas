package app.features.tree

import app.features.game.GameStore
import app.features.game.Ornament
import app.features.game.Points
import app.features.game.SHOP_ITEMS
import app.features.game.ShopItem
import app.features.game.Slots
import app.features.game.TOKEN_HEADER
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PatchMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.PutMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

data class ShopResponse(val items: List<ShopItem>)

data class TreeResponse(
    val name: String,
    val slots: Slots,
    val ornaments: List<Ornament>,
    val inventory: Map<String, Int>,
    val owned: List<String>,
    val points: Points,
)

data class NameRequest(val name: String? = null)

data class SlotRequest(val itemId: String? = null)

data class PurchaseRequest(val itemId: String? = null)

data class MoveRequest(val x: Double? = null, val y: Double? = null)

data class OrnamentRequest(val itemId: String? = null, val x: Double? = null, val y: Double? = null)

@RestController
@RequestMapping("/api/tree")
class TreeController(private val store: GameStore) {
    @GetMapping("/shop")
    fun shop() = ShopResponse(SHOP_ITEMS)

    @GetMapping("/{playerId}")
    fun tree(@PathVariable playerId: String): TreeResponse {
        store.player(playerId)
        return TreeResponse(store.treeName(playerId), store.slots(playerId), store.ornaments(playerId), store.inventory(playerId), store.owned(playerId), store.points(playerId))
    }

    @PostMapping("/{playerId}/ornaments")
    fun addOrnament(@PathVariable playerId: String, @RequestBody request: OrnamentRequest, @RequestHeader(TOKEN_HEADER, required = false) token: String?): TreeResponse {
        store.requireToken(playerId, token)
        store.addOrnament(playerId, request.itemId, request.x, request.y)
        return tree(playerId)
    }

    @PostMapping("/{playerId}/purchases")
    fun buy(@PathVariable playerId: String, @RequestBody request: PurchaseRequest, @RequestHeader(TOKEN_HEADER, required = false) token: String?): TreeResponse {
        store.requireToken(playerId, token)
        store.buy(playerId, request.itemId)
        return tree(playerId)
    }

    @PutMapping("/{playerId}/name")
    fun rename(@PathVariable playerId: String, @RequestBody request: NameRequest, @RequestHeader(TOKEN_HEADER, required = false) token: String?): TreeResponse {
        store.requireToken(playerId, token)
        store.renameTree(playerId, request.name)
        return tree(playerId)
    }

    @PutMapping("/{playerId}/slots/{slot}")
    fun equip(@PathVariable playerId: String, @PathVariable slot: String, @RequestBody request: SlotRequest, @RequestHeader(TOKEN_HEADER, required = false) token: String?): TreeResponse {
        store.requireToken(playerId, token)
        store.equip(playerId, slot, request.itemId)
        return tree(playerId)
    }

    @PatchMapping("/{playerId}/ornaments/{index}")
    fun moveOrnament(@PathVariable playerId: String, @PathVariable index: Int, @RequestBody request: MoveRequest, @RequestHeader(TOKEN_HEADER, required = false) token: String?): TreeResponse {
        store.requireToken(playerId, token)
        store.moveOrnament(playerId, index, request.x, request.y)
        return tree(playerId)
    }

    @DeleteMapping("/{playerId}/ornaments/{index}")
    fun removeOrnament(@PathVariable playerId: String, @PathVariable index: Int, @RequestHeader(TOKEN_HEADER, required = false) token: String?): TreeResponse {
        store.requireToken(playerId, token)
        store.removeOrnament(playerId, index)
        return tree(playerId)
    }
}
