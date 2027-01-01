package com.music36.app.ui.retro

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.PointerId
import androidx.compose.ui.input.pointer.changedToDown
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LifecycleEventEffect
import androidx.media3.common.util.UnstableApi
import com.music36.app.analyse.CarteMorceau
import com.music36.app.data.Piste
import com.music36.app.data.etoiles
import com.music36.app.jeux.Cible
import com.music36.app.jeux.Coup
import com.music36.app.jeux.Feuille
import com.music36.app.jeux.Jeu
import com.music36.app.jeux.Jugement
import com.music36.app.jeux.NiveauJeu
import com.music36.app.jeux.PLACES
import com.music36.app.jeux.PartieCibles
import com.music36.app.jeux.PartieGlisse
import com.music36.app.jeux.VOIES
import com.music36.app.jeux.routeGlisse
import com.music36.app.data.pluriel
import com.music36.app.jeux.PartiePistes
import com.music36.app.jeux.nombreDePistes
import com.music36.app.jeux.parcoursCibles
import com.music36.app.jeux.partitionPistes
import com.music36.app.ui.LocalActions
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.sin

internal enum class PhaseJeu { ECOUTE, JEU, FIN, IMPOSSIBLE }

/** Une partie, de l'écoute du morceau au résultat. La molette et l'écran lui parlent tous les deux. */
internal class SessionJeu(
    val jeu: Jeu, val niveau: NiveauJeu, val molette: Boolean, val piste: Piste
) {
    var phase by mutableStateOf(PhaseJeu.ECOUTE)
        private set
    var record by mutableStateOf(false)
    var perdu by mutableStateOf(false)
        private set
    /** La musique est partie ailleurs avant la fin : la partie s'arrête, et ne compte pas. */
    var interrompue by mutableStateOf(false)
        private set

    // Ce que l'écran écrit en toutes lettres : ne change qu'à un coup, pas à chaque image.
    var score by mutableLongStateOf(0L)
        private set
    var serie by mutableIntStateOf(0)
        private set
    var vie by mutableFloatStateOf(1f)
        private set
    var dernier by mutableStateOf<Coup?>(null)
        private set

    val enJeuALaMolette: Boolean get() = molette && phase == PhaseJeu.JEU

    var pistes: PartiePistes? = null
        private set
    var cibles: PartieCibles? = null
        private set
    var glisse: PartieGlisse? = null
        private set
    val feuille: Feuille? get() = pistes?.feuille ?: cibles?.feuille ?: glisse?.feuille
    /** La route de Glisse : ses éclats, et la musique qui fait son décor. */
    var route: RouteGlisse? = null
        private set

    /** La piste où se tient la main, et le cran où pointe le viseur. */
    var main = 0
        private set
    var viseur = 0
        private set
    private var crans = 0
    val appuyees = HashMap<PointerId, Int>()

    /** L'instant du morceau tel qu'on l'entend, lissé d'une image à l'autre. */
    var ms = 0L
        private set
    private var horloge = 0.0
    /** Passé cet instant, la musique s'arrête ou recommence : plus rien ne viendra. */
    private var bout = Long.MAX_VALUE
    /** La musique est bien revenue au début : avant, le lecteur peut dire encore où il en était. */
    private var lancee = false
    private var attente = 0f

    /** [retard] : celui du son, déjà déduit des positions que reçoit [avancer]. */
    fun preparer(carte: CarteMorceau?, retard: Int = 0) {
        if (carte == null) {
            phase = PhaseJeu.IMPOSSIBLE
            return
        }
        bout = carte.dureeMs - retard - 250L
        when (jeu) {
            Jeu.PISTES -> {
                val n = nombreDePistes(niveau)
                pistes = PartiePistes(partitionPistes(carte, niveau, molette), n, molette)
                main = n / 2
            }
            Jeu.CIBLES -> cibles = PartieCibles(parcoursCibles(carte, niveau, molette), niveau, molette)
            Jeu.GLISSE, Jeu.ESQUIVE -> {
                val esquive = jeu == Jeu.ESQUIVE
                glisse = PartieGlisse(routeGlisse(carte, niveau, esquive, molette), niveau, esquive)
                route = RouteGlisse(carte)
            }
        }
        val aJouer = pistes?.notes?.size ?: cibles?.cibles?.size ?: glisse?.blocs?.size ?: 0
        phase = if (aJouer < 8) PhaseJeu.IMPOSSIBLE
        else PhaseJeu.JEU
    }

    fun tourner(sens: Int) {
        if (phase != PhaseJeu.JEU || !molette) return
        when (jeu) {
            Jeu.PISTES -> {
                // Deux crans par piste : à un seul, le pouce dépasse la piste visée.
                crans += sens
                if (abs(crans) >= CRANS_PAR_PISTE) {
                    main = (main + sens).coerceIn(0, (pistes?.pistes ?: 1) - 1)
                    crans = 0
                }
            }
            Jeu.CIBLES -> viseur = Math.floorMod(viseur + sens, PLACES)
            Jeu.GLISSE, Jeu.ESQUIVE -> {
                // Revenir en arrière compte aussitôt : le cran déjà fait dans l'autre sens s'oublie.
                crans = if (crans * sens < 0) sens else crans + sens
                if (abs(crans) >= CRANS_PAR_PISTE) {
                    glisse?.decaler(sens)
                    crans = 0
                }
            }
        }
    }

    /**
     * Le pouce est posé là sur la molette : le viseur se met au même angle, la main ou le véhicule sur la
     * voie qui est au-dessus de lui.
     */
    fun pointer(pouce: Pouce) {
        if (phase != PhaseJeu.JEU || !molette) return
        when (jeu) {
            Jeu.PISTES -> main = voieDuPouce(pouce.x, pistes?.pistes ?: 1, main)
            Jeu.CIBLES -> if (pouce.rayon > 0.2f) viseur = placeDuPouce(pouce.angle)
            Jeu.GLISSE, Jeu.ESQUIVE -> glisse?.let { it.viser(voieDuPouce(pouce.x, VOIES, it.visee)) }
        }
    }

    /** Une image. [position] : celle du lecteur, retard du son déduit. */
    fun avancer(dt: Float, position: Long, enLecture: Boolean, vitesse: Float) {
        if (phase != PhaseJeu.JEU) return
        if (!lancee) {
            if (position > SAUT_MS && attente < 2f) {
                attente += dt
                return
            }
            lancee = true
        }
        horloge += if (enLecture) dt * 1_000.0 * vitesse else 0.0
        val ecart = position - horloge
        // Trop loin pour une image lente : la musique a joué sans nous, et juger d'un coup tout ce qui est
        // passé ferait perdre la partie.
        if (abs(ecart) > SAUT_MS * maxOf(1f, vitesse)) return interrompre()
        // La position du lecteur avance par à-coups : on la suit en douceur, sauf vrai saut.
        horloge = if (abs(ecart) > 150) position.toDouble() else horloge + ecart * 0.08
        ms = horloge.toLong()
        val auBout = ms > bout
        pistes?.let { p -> p.avancer(ms, main, appuyees.values.toSet()).forEach(::noter) }
        cibles?.let { c -> c.avancer(ms, viseur).forEach(::noter) }
        glisse?.let { g ->
            g.conduire(dt)
            route?.avancer(g, ms, dt)
            // Les derniers groupes comptent, même si leur délai dépasse la fin du morceau.
            if (auBout && !g.esquive) g.avancer(g.fin + PartieGlisse.TENUE * 4, ArrayList())
            serie = g.feuille.serie
            vie = g.feuille.vie
            if (g.perdue) {
                perdu = true
                finir()
            }
        }
        feuille?.let { if (it.score != score) score = it.score }
        val fin = pistes?.takeIf { it.terminee }?.fin ?: cibles?.takeIf { it.terminee }?.fin
            ?: glisse?.takeIf { it.terminee }?.fin
        if (auBout || fin != null && ms > fin + 900) finir()
    }

    fun poser(id: PointerId, place: Offset, terrain: IntSize) {
        if (phase != PhaseJeu.JEU || molette) return
        pistes?.let { p ->
            val l = (place.x / terrain.width * p.pistes).toInt().coerceIn(0, p.pistes - 1)
            appuyees[id] = l
            p.toucher(l, ms)?.let(::noter)
        }
        cibles?.let { c ->
            val zone = Terrain(Size(terrain.width.toFloat(), terrain.height.toFloat()), false)
            c.toucher(ms) { cible ->
                val o = zone.place(cible)
                hypot(o.x - place.x, o.y - place.y) <= zone.rayon * 1.25f
            }?.let(::noter)
        }
        glisse?.viser((place.x / terrain.width * VOIES).toInt())
    }

    /** Sur la route, le doigt posé conduit sans se relever. */
    fun glisser(place: Offset, terrain: IntSize) {
        if (phase == PhaseJeu.JEU && !molette) glisse?.viser((place.x / terrain.width * VOIES).toInt())
    }

    fun lever(id: PointerId) { appuyees.remove(id) }

    private fun noter(coup: Coup) {
        dernier = coup
        val f = feuille ?: return
        score = f.score
        serie = f.serie
        vie = f.vie
        if (f.vie <= 0f && niveau != NiveauJeu.FACILE) {
            perdu = true
            finir()
        }
    }

    /** La musique a changé de titre ou d'endroit. Si tout était déjà joué, c'est une fin comme une autre. */
    fun interrompre() {
        if (phase != PhaseJeu.JEU) return
        interrompue = glisse?.let { it.prochain < it.blocs.size } ?: feuille?.let { it.total < it.prevues } ?: true
        finir()
    }

    private fun finir() {
        if (phase == PhaseJeu.JEU) phase = PhaseJeu.FIN
    }

    private companion object {
        const val CRANS_PAR_PISTE = 2
        /** Ce que la musique peut avancer entre deux images sans que la partie s'arrête. */
        const val SAUT_MS = 3_000L
    }
}

/**
 * La voie au-dessus du pouce, de −1 à 1 en travers de la molette. À la frontière, on garde l'[actuelle] :
 * un pouce qui tremble ne doit pas la faire clignoter.
 */
internal fun voieDuPouce(x: Float, voies: Int, actuelle: Int): Int {
    val place = (x / com.music36.app.jeux.arcade.PartieArcade.PORTEE_DU_POUCE + 1f) / 2f * voies
    if (place > actuelle - 0.12f && place < actuelle + 1.12f) return actuelle.coerceIn(0, voies - 1)
    return kotlin.math.floor(place).toInt().coerceIn(0, voies - 1)
}

/** La cible que montre le pouce : la première est en haut, et l'on tourne comme une horloge. */
internal fun placeDuPouce(angle: Float): Int =
    Math.floorMod(Math.round((angle + PI.toFloat() / 2f) * PLACES / (2f * PI.toFloat())), PLACES)

/** Où se dessinent les cibles : un anneau à la molette, tout l'écran aux doigts. */
internal class Terrain(private val taille: Size, private val anneau: Boolean) {
    val cote = minOf(taille.width, taille.height)
    val rayon = cote * if (anneau) 0.075f else 0.085f
    val centre = Offset(taille.width / 2f, taille.height / 2f)
    val grand = cote * 0.38f

    fun place(c: Cible): Offset = if (anneau) place(c.cran) else Offset(
        rayon * 1.6f + c.x * (taille.width - rayon * 3.2f),
        rayon * 1.6f + c.y * (taille.height - rayon * 3.2f)
    )

    fun place(cran: Int): Offset {
        val a = cran * 2f * PI.toFloat() / PLACES
        return centre + Offset(sin(a), -cos(a)) * grand
    }
}

@UnstableApi
@Composable
internal fun EcranJeuRetro(
    session: SessionJeu,
    enLecture: Boolean,
    vitesse: Float,
    /** La position entendue, retard du son déduit. */
    position: () -> Long
) {
    EcranAllume(enLecture && session.phase == PhaseJeu.JEU)
    // À 90 Hz, l'horloge ne garderait qu'une image sur deux : quarante-cinq par seconde.
    EcranASoixante()
    // La musique mène le jeu : application cachée, elle ferait passer toutes les notes.
    // ⚠️ À l'arrêt de l'application seulement : quitter le jeu ne doit pas couper le son.
    val lecteur = LocalActions.current.lecteur
    LifecycleEventEffect(Lifecycle.Event.ON_STOP) {
        if (session.phase == PhaseJeu.JEU && lecteur.etat.value.enLecture) lecteur.basculerLecture()
    }
    val image = horlogeDImages(session, session.phase, enLecture) { dt ->
        session.avancer(dt, position(), enLecture, vitesse)
        enLecture && session.phase == PhaseJeu.JEU
    }
    val couleurs = CouleursJeu(
        MaterialTheme.colorScheme.primary, MaterialTheme.colorScheme.tertiary,
        MaterialTheme.colorScheme.surfaceContainerHighest, MaterialTheme.colorScheme.onSurface,
        MaterialTheme.colorScheme.error
    )

    Column(Modifier.fillMaxSize().testTag("jeu_retro")) {
        BarreTitreRetro("${session.jeu.libelle} · ${session.niveau.libelle}", enLecture)
        Row(
            Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                "%,d".format(java.util.Locale.FRANCE, session.score),
                style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold,
                modifier = Modifier.testTag("score")
            )
            Text(
                session.dernier?.jugement?.libelle.orEmpty(),
                style = MaterialTheme.typography.titleMedium,
                color = session.dernier?.let { couleurs.de(it.jugement) } ?: couleurs.encre
            )
            Text(
                if (session.serie > 1) "${session.serie} d'affilée ×${(session.serie / 10 + 1).coerceAtMost(4)}"
                else "",
                style = MaterialTheme.typography.labelLarge,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
        if (if (session.jeu.surRoute) session.jeu == Jeu.ESQUIVE else session.niveau != NiveauJeu.FACILE) {
            LinearProgressIndicator(
                progress = { session.vie },
                color = if (session.vie > 0.34f) couleurs.vif else couleurs.rate,
                modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp)
            )
        }
        Box(
            Modifier.fillMaxSize().clipToBounds().pointerInput(session) {
                awaitEachGesture {
                    val premier = awaitFirstDown(requireUnconsumed = false)
                    // ⚠️ Un geste peut finir sans que le doigt se lève, si l'appareil tourne : la piste restait
                    // tenue toute la partie, et marquait toute seule.
                    try {
                        session.poser(premier.id, premier.position, size)
                        do {
                            val e = awaitPointerEvent()
                            e.changes.forEach {
                                if (it.changedToDown()) session.poser(it.id, it.position, size)
                                else if (it.pressed) session.glisser(it.position, size)
                                else session.lever(it.id)
                            }
                        } while (e.changes.any { it.pressed })
                    } finally {
                        session.appuyees.clear()
                    }
                }
            },
            contentAlignment = Alignment.Center
        ) {
            if (session.phase == PhaseJeu.JEU) {
                Canvas(Modifier.fillMaxSize()) {
                    image.longValue
                    session.pistes?.let { dessinerPistes(session, it, couleurs) }
                    session.cibles?.let { dessinerCibles(session, it, couleurs) }
                    session.glisse?.let { g ->
                        session.route?.dessiner(this, g, session.ms, session.niveau, couleurs)
                    }
                }
            }
            val message = when {
                session.phase == PhaseJeu.ECOUTE -> "J'écoute le morceau…"
                session.phase == PhaseJeu.IMPOSSIBLE ->
                    "Pas de quoi jouer sur ce titre : trop court, trop long, trop calme ou illisible."
                session.phase == PhaseJeu.JEU && !enLecture -> "Pause\n\nCentre pour reprendre"
                else -> null
            }
            if (message != null) Annonce { Text(message, textAlign = TextAlign.Center) }
            if (session.phase == PhaseJeu.JEU) session.route?.annonce?.let { mot ->
                Text(
                    mot, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold,
                    color = Color.White,
                    modifier = Modifier.align(Alignment.TopCenter).padding(top = 10.dp)
                        .background(
                            Color.Black.copy(alpha = 0.45f),
                            androidx.compose.foundation.shape.RoundedCornerShape(8.dp)
                        )
                        .padding(horizontal = 10.dp, vertical = 3.dp)
                )
            }
            if (session.phase == PhaseJeu.FIN) Resultat(session)
        }
    }
}

@Composable
private fun Annonce(contenu: @Composable () -> Unit) {
    Box(
        Modifier
            .padding(20.dp)
            .background(
                MaterialTheme.colorScheme.surface.copy(alpha = 0.88f),
                androidx.compose.foundation.shape.RoundedCornerShape(12.dp)
            )
            .padding(20.dp)
    ) { contenu() }
}

@Composable
private fun Resultat(session: SessionJeu) {
    val f = session.feuille ?: return
    Annonce {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                if (session.perdu) "Perdu" else if (session.interrompue) "Partie arrêtée"
                else etoiles(f.etoiles).ifBlank { "☆☆☆☆☆" },
                style = MaterialTheme.typography.headlineSmall,
                color = MaterialTheme.colorScheme.primary
            )
            if (session.record) Text("Nouveau record", color = MaterialTheme.colorScheme.tertiary)
            if (session.interrompue) Text(
                "La musique a changé de titre ou d'endroit : cette partie ne compte pas.",
                style = MaterialTheme.typography.bodySmall, textAlign = TextAlign.Center
            )
            Text(
                "%,d points".format(java.util.Locale.FRANCE, f.score),
                style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold
            )
            Text(
                (if (session.jeu.surRoute) "${(f.precision * 100).toInt()} % d'une belle partie"
                else "Précision ${(f.precision * 100).toInt()} %") + " · ${f.meilleure} d'affilée"
            )
            Text(
                session.glisse?.let { g ->
                    if (g.esquive) "${g.reussis} rangées passées · ${g.debords} choc${pluriel(g.debords)}"
                    else "${g.reussis} blocs assemblés · ${g.debords} débordement${pluriel(g.debords)}"
                } ?: Jugement.entries.joinToString(" · ") { "${it.libelle} ${f.comptes[it.ordinal]}" },
                style = MaterialTheme.typography.bodySmall, textAlign = TextAlign.Center
            )
            Text(
                "Centre : rejouer · MENU : quitter",
                style = MaterialTheme.typography.labelMedium,
                modifier = Modifier.padding(top = 10.dp)
            )
        }
    }
}

internal class CouleursJeu(
    val vif: Color, val second: Color, val fond: Color, val encre: Color, val rate: Color
) {
    fun de(j: Jugement) = when (j) {
        Jugement.PARFAIT -> vif
        Jugement.BIEN -> second
        Jugement.JUSTE -> encre
        Jugement.RATE -> rate
    }
}

/** Vert, rouge, jaune, bleu, orange : distincts sur tous les thèmes. */
private val TEINTES = listOf(
    Color(0xFF4CC26A), Color(0xFFE5534B), Color(0xFFF2C744), Color(0xFF4A90E2), Color(0xFFF08A35)
)

private fun DrawScope.dessinerPistes(s: SessionJeu, p: PartiePistes, c: CouleursJeu) {
    val l = size.width / p.pistes
    val ligne = size.height * 0.86f
    val visible = intArrayOf(2_200, 1_900, 1_550, 1_300)[s.niveau.ordinal]
    fun y(ms: Long) = ligne - (ms - s.ms) * ligne / visible

    for (i in 0 until p.pistes) {
        val tenue = if (s.molette) i == s.main else i in s.appuyees.values
        if (tenue) drawRect(TEINTES[i].copy(alpha = 0.20f), Offset(i * l, 0f), Size(l, size.height))
        if (i > 0) drawLine(c.fond, Offset(i * l, 0f), Offset(i * l, size.height), 2f)
        drawCircle(TEINTES[i].copy(alpha = if (tenue) 0.95f else 0.35f), l * 0.27f, Offset((i + 0.5f) * l, ligne),
            style = Stroke(if (tenue) 10f else 5f))
    }
    drawLine(c.encre.copy(alpha = 0.3f), Offset(0f, ligne), Offset(size.width, ligne), 3f)

    for (i in p.premierVisible() until p.notes.size) {
        val n = p.notes[i]
        val haut = y(n.ms.toLong())
        if (haut < -l) break
        val tenue = p.tenue(i)
        if (p.jugee(i) && !tenue) continue
        val x = (n.piste + 0.5f) * l
        val teinte = TEINTES[n.piste]
        if (n.duree > 0) {
            val bas = if (tenue) ligne else haut
            val sommet = y((n.ms + n.duree).toLong())
            if (bas > sommet) drawRoundRect(
                teinte.copy(alpha = if (tenue) 0.9f else 0.45f), Offset(x - l * 0.09f, sommet),
                Size(l * 0.18f, bas - sommet), CornerRadius(l * 0.09f)
            )
        }
        if (!tenue) {
            drawCircle(teinte, l * 0.23f, Offset(x, haut))
            drawCircle(Color.White.copy(alpha = 0.55f), l * 0.09f, Offset(x, haut))
        }
    }
    // L'éclat du dernier coup.
    s.dernier?.let { coup ->
        val age = s.ms - coup.ms
        if (age in 0..220) {
            val k = age / 220f
            drawCircle(
                c.de(coup.jugement).copy(alpha = 1f - k), l * (0.28f + 0.25f * k),
                Offset((p.notes[coup.index].piste + 0.5f) * l, ligne), style = Stroke(8f * (1f - k) + 1f)
            )
        }
    }
    // La main, à la molette : un curseur sous la ligne.
    if (s.molette) drawRoundRect(
        c.encre, Offset(s.main * l + l * 0.15f, size.height * 0.955f),
        Size(l * 0.7f, size.height * 0.018f), CornerRadius(12f)
    )
}

private fun DrawScope.dessinerCibles(s: SessionJeu, p: PartieCibles, c: CouleursJeu) {
    val t = Terrain(size, s.molette)
    if (s.molette) {
        drawCircle(c.fond, t.grand, t.centre, style = Stroke(6f))
        val vise = t.place(s.viseur)
        drawLine(c.encre.copy(alpha = 0.55f), t.centre, vise, 8f, StrokeCap.Round)
        drawCircle(c.encre, t.rayon * 1.18f, vise, style = Stroke(9f))
        drawCircle(c.encre, t.rayon * 0.4f, t.centre)
    }
    // De la plus lointaine à la plus proche : celle à jouer reste dessus.
    var fin = p.premiere
    while (fin < p.cibles.size && p.cibles[fin].ms - s.ms < p.approche) fin++
    for (i in fin - 1 downTo p.premiere) {
        if (p.jugement(i) != null) continue
        val cible = p.cibles[i]
        val o = t.place(cible)
        val reste = ((cible.ms - s.ms) / p.approche.toFloat()).coerceIn(0f, 1f)
        val teinte = TEINTES[(i - cible.numero + PLACES) % TEINTES.size]
        val opacite = (1f - reste * 0.75f).coerceIn(0f, 1f)
        drawCircle(teinte.copy(alpha = opacite * 0.85f), t.rayon, o)
        drawCircle(Color.White.copy(alpha = opacite * 0.8f), t.rayon, o, style = Stroke(4f))
        drawCircle(teinte.copy(alpha = opacite), t.rayon * (1f + reste * 2.2f), o, style = Stroke(5f))
        // Le chemin jusqu'à la suivante : l'œil sait où aller.
        val suivante = p.cibles.getOrNull(i + 1)
        if (suivante != null && i + 1 < fin && suivante.numero > cible.numero && !s.molette) {
            drawLine(c.encre.copy(alpha = opacite * 0.25f), o, t.place(suivante), 3f)
        }
    }
    s.dernier?.let { coup ->
        val age = s.ms - coup.ms
        if (age in 0..260) {
            val k = age / 260f
            drawCircle(
                c.de(coup.jugement).copy(alpha = 1f - k), t.rayon * (1f + 0.8f * k),
                t.place(p.cibles[coup.index]), style = Stroke(9f * (1f - k) + 1f)
            )
        }
    }
}
