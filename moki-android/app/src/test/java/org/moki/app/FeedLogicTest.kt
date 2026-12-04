package org.moki.app

import org.junit.Assert.*
import org.junit.Test

class FeedLogicTest {
    private val block = javaClass.getResource("/feed_block.html")!!.readText()
    private val page = "<html><body>x</body>$block<script>var a=1</script></html>"
    private val allOn = Flags(true, true, true, true)
    private val empty = Seen(false, null, emptySet(), emptySet())

    @Test fun parsesRealFeedBlock() {
        val f = FeedLogic.parseFeed(page)!!
        assertEquals("2026-12-04-premium", f.update!!.id)
        assertEquals(12, f.games.size)
        assertEquals("zilcargo", f.games[0].id)
    }

    @Test fun noBlockGivesNull() = assertNull(FeedLogic.parseFeed("<html></html>"))

    @Test fun firstRunReportsNothingButStoresState() {
        val feed = FeedLogic.parseFeed(page)
        val r = FeedLogic.evaluate(feed, listOf(Announcement("1", "A", "b")), empty, allOn)
        assertTrue(r.notices.isEmpty())
        assertTrue(r.newSeen.initialized)
        assertEquals("2026-12-04-premium", r.newSeen.updateId)
        assertEquals(12, r.newSeen.gameIds.size)
        assertEquals(setOf("1"), r.newSeen.announceIds)
    }

    @Test fun secondRunSameFeedReportsNothing() {
        val feed = FeedLogic.parseFeed(page)
        val r1 = FeedLogic.evaluate(feed, emptyList(), empty, allOn)
        val r2 = FeedLogic.evaluate(feed, emptyList(), r1.newSeen, allOn)
        assertTrue(r2.notices.isEmpty())
    }

    private fun seeded() = FeedLogic.evaluate(FeedLogic.parseFeed(page), emptyList(), empty, allOn).newSeen

    @Test fun newUpdateAndSingleGame() {
        val s = seeded()
        val feed = Feed(Update("u2", "Neu", "Text"), listOf(Game("neu-spiel", "Neu Spiel")) + FeedLogic.parseFeed(page)!!.games)
        val r = FeedLogic.evaluate(feed, emptyList(), s, allOn)
        assertEquals(2, r.notices.size)
        assertEquals("Neues Update", r.notices[0].title)
        assertEquals("Neu: Text", r.notices[0].text)
        assertEquals("Neues Spiel", r.notices[1].title)
        assertEquals("Neu Spiel", r.notices[1].text)
        assertEquals("#/spiel/neu-spiel", r.notices[1].target)
        // gleiche Meldung nie zweimal
        assertTrue(FeedLogic.evaluate(feed, emptyList(), r.newSeen, allOn).notices.isEmpty())
    }

    @Test fun multipleGamesText() {
        val s = seeded()
        val gs = listOf("a", "b", "c", "d").map { Game(it, it.uppercase()) }
        val r = FeedLogic.evaluate(Feed(null, gs), null, s, allOn)
        assertEquals("Neue Spiele", r.notices[0].title)
        assertEquals("A, B und 2 weitere", r.notices[0].text)
        assertNull(r.notices[0].target)
        assertEquals("A, B und C", FeedLogic.gamesText(gs.take(3)))
        assertEquals("A und B", FeedLogic.gamesText(gs.take(2)))
    }

    @Test fun disabledCategoryStillUpdatesState() {
        val s = seeded()
        val feed = Feed(Update("u2", "t", "x"), listOf(Game("n", "N")))
        val r = FeedLogic.evaluate(feed, listOf(Announcement("9", "T", "B")), s,
            Flags(push = true, updates = false, games = false, announce = false))
        assertTrue(r.notices.isEmpty())
        assertEquals("u2", r.newSeen.updateId)
        assertTrue("n" in r.newSeen.gameIds)
        assertEquals(setOf("9"), r.newSeen.announceIds)
    }

    @Test fun pushOffReportsNothingButUpdatesState() {
        val s = seeded()
        val r = FeedLogic.evaluate(Feed(Update("u3", "t", "x"), emptyList()), null, s, Flags(false, true, true, true))
        assertTrue(r.notices.isEmpty())
        assertEquals("u3", r.newSeen.updateId)
    }

    @Test fun failedFetchKeepsState() {
        val s = seeded()
        val r = FeedLogic.evaluate(null, null, s, allOn)
        assertEquals(s, r.newSeen)
        assertTrue(r.notices.isEmpty())
    }

    @Test fun failedFirstFetchDoesNotMarkInitialized() {
        val r = FeedLogic.evaluate(null, null, empty, allOn)
        assertFalse(r.newSeen.initialized)
    }

    @Test fun maxThreeNoticesWithSummary() {
        val s = seeded()
        val anns = (1..5).map { Announcement("a$it", "T$it", "B$it") }
        val feed = Feed(Update("u9", "t", "x"), emptyList())
        val r = FeedLogic.evaluate(feed, anns, s, allOn)
        assertEquals(3, r.notices.size)
        assertEquals("Neuigkeiten bei Moki", r.notices[2].title)
        assertEquals("4 weitere Meldungen", r.notices[2].text)
    }

    @Test fun announcementsParsedWithoutEmoji() {
        val j = """[{"id":"7f","title":"Hallo","body":"Welt","emoji":"x","link_url":null,"link_label":null}]"""
        val a = FeedLogic.parseAnnouncements(j)
        assertEquals(listOf(Announcement("7f", "Hallo", "Welt")), a)
        assertTrue(FeedLogic.parseAnnouncements("kaputt").isEmpty())
    }

    /** Minimaler HTTP-Server auf Sockets; antwortet je nach Pfad. */
    private class MiniServer(val routes: (String, String, Map<String, String>, String) -> Pair<Int, String>) {
        val ss = java.net.ServerSocket(0, 50, java.net.InetAddress.getByName("127.0.0.1"))
        val port get() = ss.localPort
        private val th = Thread {
            while (!ss.isClosed) try {
                val s = ss.accept()
                val inp = s.getInputStream().buffered()
                fun line(): String { val b = StringBuilder(); while (true) { val c = inp.read(); if (c < 0 || c == '\n'.code) break; if (c != '\r'.code) b.append(c.toChar()) }; return b.toString() }
                val req = line().split(" ")
                val h = HashMap<String, String>()
                while (true) { val l = line(); if (l.isEmpty()) break; val k = l.substringBefore(":").lowercase(); h[k] = l.substringAfter(":").trim() }
                val len = h["content-length"]?.toInt() ?: 0
                val body = String(ByteArray(len).also { var o = 0; while (o < len) o += inp.read(it, o, len - o) })
                val (code, resp) = routes(req[0], req[1], h, body)
                val rb = resp.toByteArray()
                s.getOutputStream().apply {
                    write("HTTP/1.1 $code X\r\nContent-Length: ${rb.size}\r\nConnection: close\r\n\r\n".toByteArray()); write(rb); flush()
                }
                s.close()
            } catch (_: Exception) {}
        }.also { it.isDaemon = true; it.start() }
        fun stop() = ss.close()
    }

    @Test fun netAgainstLocalServer() {
        var seen = ""
        val srv = MiniServer { m, path, h, body ->
            when {
                path.startsWith("/rest/v1/rpc/moki_announcements_active") -> {
                    seen = "$m|${h["apikey"]}|${h["authorization"]}|$body"
                    200 to """[{"id":"x1","title":"T","body":"B"}]"""
                }
                path.startsWith("/404") -> 404 to "nein"
                else -> 200 to page
            }
        }
        try {
            val base = "http://127.0.0.1:${srv.port}"
            assertNotNull(FeedLogic.parseFeed(Net.get("$base/?t=1")!!))
            val ann = FeedLogic.parseAnnouncements(
                Net.post("$base/rest/v1/rpc/moki_announcements_active", "{}",
                    mapOf("apikey" to "K", "Authorization" to "Bearer K"))!!)
            assertEquals("x1", ann[0].id)
            assertEquals("POST|K|Bearer K|{}", seen)
            assertNull(Net.get("$base/404"))
            assertNull(Net.get("http://127.0.0.1:1/"))
        } finally { srv.stop() }
    }
}
