from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_AUTO_SHAPE_TYPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt


BASE = Path(__file__).resolve().parents[1]
ASSETS = BASE / "docs" / "presentations" / "assets"
OUT = BASE / "docs" / "presentations" / "presentation_cours_llm_professionnelle.pptx"
SHORT = BASE / "presentation.pptx"
OUT.parent.mkdir(parents=True, exist_ok=True)

BG = RGBColor(8, 16, 43)
PANEL = RGBColor(18, 28, 68)
PANEL_ALT = RGBColor(24, 39, 92)
LINE = RGBColor(65, 102, 190)
CYAN = RGBColor(69, 216, 255)
BLUE = RGBColor(92, 129, 255)
WHITE = RGBColor(242, 247, 255)
MUTED = RGBColor(182, 197, 224)
SOFT = RGBColor(16, 22, 55)

IMAGES = [
    ASSETS / "video1_NLOBYtfdxuM.jpg",
    ASSETS / "video2_bNjVxUDZQfM.jpg",
    ASSETS / "video3_hVM8qGRTaOA.jpg",
]


def fill_bg(slide):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = BG


def add_panel(slide, l, t, w, h, fill=PANEL, line=LINE):
    s = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.ROUNDED_RECTANGLE, l, t, w, h)
    s.fill.solid()
    s.fill.fore_color.rgb = fill
    s.line.color.rgb = line
    s.line.width = Pt(1)
    return s


def add_text(slide, l, t, w, h, text, size=18, color=WHITE, bold=False, align=PP_ALIGN.LEFT):
    s = slide.shapes.add_textbox(l, t, w, h)
    tf = s.text_frame
    tf.clear()
    tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.TOP
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.03)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    p = tf.paragraphs[0]
    p.alignment = align
    r = p.add_run()
    r.text = text
    r.font.name = "Aptos"
    r.font.size = Pt(size)
    r.font.bold = bold
    r.font.color.rgb = color
    return s


def add_bullets(slide, l, t, w, h, items, size=15):
    s = slide.shapes.add_textbox(l, t, w, h)
    tf = s.text_frame
    tf.clear()
    tf.word_wrap = True
    tf.margin_left = Inches(0.08)
    tf.margin_right = Inches(0.03)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = item
        p.space_after = Pt(6)
        p.alignment = PP_ALIGN.LEFT
        p.font.name = "Aptos"
        p.font.size = Pt(size)
        p.font.color.rgb = WHITE
    return s


def add_title(slide, title, subtitle):
    add_panel(slide, Inches(0.7), Inches(0.35), Inches(1.9), Inches(0.34), fill=PANEL_ALT, line=CYAN)
    add_text(slide, Inches(0.78), Inches(0.4), Inches(1.7), Inches(0.18), "Cours | LLM", size=10.5, color=CYAN, bold=True, align=PP_ALIGN.CENTER)
    add_text(slide, Inches(0.72), Inches(0.82), Inches(11.0), Inches(0.5), title, size=24, bold=True)
    bar = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.RECTANGLE, Inches(0.74), Inches(1.28), Inches(2.1), Inches(0.04))
    bar.fill.solid()
    bar.fill.fore_color.rgb = BLUE
    bar.line.fill.background()
    add_text(slide, Inches(0.72), Inches(1.4), Inches(11.2), Inches(0.26), subtitle, size=11.2, color=MUTED)


def add_footer(slide, page):
    add_text(slide, Inches(0.72), Inches(7.0), Inches(7.6), Inches(0.16), "Support de cours professionnel sur les grands modeles de langage", size=9, color=MUTED)
    add_text(slide, Inches(11.95), Inches(6.98), Inches(0.4), Inches(0.16), str(page), size=10, color=CYAN, bold=True, align=PP_ALIGN.RIGHT)


def add_image(slide, path, l, t, w, h, caption="Illustration"):
    add_panel(slide, l, t, w, h, fill=SOFT, line=BLUE)
    if path.exists():
        slide.shapes.add_picture(str(path), l + Inches(0.08), t + Inches(0.08), width=w - Inches(0.16), height=h - Inches(0.34))
    add_text(slide, l + Inches(0.06), t + h - Inches(0.16), w - Inches(0.12), Inches(0.1), caption, size=9, color=MUTED, align=PP_ALIGN.CENTER)


def add_arrow(slide, l, t):
    s = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.CHEVRON, l, t, Inches(0.34), Inches(0.22))
    s.fill.solid()
    s.fill.fore_color.rgb = CYAN
    s.line.color.rgb = CYAN


def decorate(slide):
    for x, y in [(0.4, 0.5), (2.2, 0.7), (4.8, 0.45), (10.8, 0.55), (12.2, 1.0), (11.9, 6.4)]:
        s = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.OVAL, Inches(x), Inches(y), Inches(0.03), Inches(0.03))
        s.fill.solid()
        s.fill.fore_color.rgb = WHITE
        s.line.fill.background()


SLIDES = [
    ("Comprendre les grands modeles de langage", "Presentation de cours sur les LLM, leur entrainement, la tokenisation et les embeddings."),
    ("Plan du cours", "Une progression claire du concept general vers les mecanismes internes."),
    ("Definition d'un LLM", "Un grand modele de langage est un modele de deep learning specialise dans le texte."),
    ("Place des LLM dans l'IA", "Les LLM sont une branche specialisee du machine learning et du deep learning."),
    ("Architecture Transformer", "L'architecture cle derriere les LLM modernes."),
    ("Prediction du prochain token", "Le coeur de la generation repose sur une prediction sequentielle."),
    ("Du modele de base a l'assistant", "Le systeme passe par plusieurs etapes avant de devenir conversationnel."),
    ("Importance des donnees", "La qualite du modele depend fortement de la qualite du corpus."),
    ("Composition du corpus", "Un bon corpus est vaste, varie, pertinent et exploitable."),
    ("Nettoyage et filtrage", "Les donnees brutes doivent etre preparees avant l'entrainement."),
    ("Tokenisation", "Le texte est converti en unites manipulables appelees tokens."),
    ("Comparaison des approches de tokenisation", "Chaque approche a ses avantages et ses limites."),
    ("Byte Pair Encoding", "Le BPE est une solution tres efficace pour les LLM."),
    ("Tokens speciaux", "Ils structurent les sequences et les echanges."),
    ("Format d'entrainement", "Le modele apprend a partir d'un contexte et d'une cible decalee."),
    ("Ordres de grandeur", "Quelques chiffres illustrent l'echelle des modeles de langage."),
    ("Pourquoi les identifiants simples ne suffisent pas", "Des nombres seuls ne representent pas correctement le sens des mots."),
    ("Limites du one-hot encoding et des n-grammes", "Ces approches sont utiles pour comprendre, mais restent insuffisantes."),
    ("Embeddings et espace semantique", "Les embeddings fournissent des representations denses et riches."),
    ("Synthese finale", "Les donnees, les tokens, les embeddings et l'attention travaillent ensemble."),
]


prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
blank = prs.slide_layouts[6]

for i, (title, subtitle) in enumerate(SLIDES, start=1):
    slide = prs.slides.add_slide(blank)
    fill_bg(slide)
    decorate(slide)
    add_title(slide, title, subtitle)

    if i == 1:
        add_panel(slide, Inches(0.78), Inches(3.0), Inches(5.75), Inches(2.28))
        add_text(slide, Inches(0.98), Inches(3.22), Inches(5.2), Inches(0.2), "Objectifs", size=18, bold=True, color=CYAN)
        add_bullets(slide, Inches(0.95), Inches(3.56), Inches(5.2), Inches(1.45), [
            "Expliquer ce qu'est un LLM.",
            "Montrer comment il apprend sur de grandes quantites de texte.",
            "Relier corpus, tokens, embeddings et generation.",
        ])
        add_image(slide, IMAGES[0], Inches(7.0), Inches(0.88), Inches(5.45), Inches(5.78), "Theme techno professionnel")

    elif i == 2:
        add_panel(slide, Inches(0.88), Inches(1.95), Inches(6.15), Inches(4.95))
        add_bullets(slide, Inches(1.08), Inches(2.18), Inches(5.75), Inches(4.2), [
            "1. Definition et place des LLM dans l'intelligence artificielle",
            "2. Architecture Transformer et prediction autoregressive",
            "3. Corpus d'entrainement et preparation des donnees",
            "4. Tokenisation, BPE et structure des sequences",
            "5. Embeddings, position et attention",
            "6. Synthese generale",
        ], size=17)
        add_image(slide, IMAGES[1], Inches(7.22), Inches(1.95), Inches(5.23), Inches(4.95), "Vision d'ensemble du pipeline")

    elif i == 3:
        add_panel(slide, Inches(0.82), Inches(1.95), Inches(5.95), Inches(4.95))
        add_bullets(slide, Inches(1.0), Inches(2.18), Inches(5.5), Inches(4.2), [
            "Un LLM traite et genere du texte en langage naturel.",
            "Il peut repondre, resumer, reformuler, traduire et rediger.",
            "Il peut aussi assister la programmation et la production de contenu.",
            "Sa force vient de l'apprentissage sur des volumes massifs de donnees textuelles.",
        ], size=16)
        add_panel(slide, Inches(7.0), Inches(1.95), Inches(5.45), Inches(4.95), fill=PANEL_ALT)
        add_text(slide, Inches(7.18), Inches(2.2), Inches(5.0), Inches(0.2), "Exemples d'usages", size=18, bold=True, color=CYAN)
        add_bullets(slide, Inches(7.18), Inches(2.58), Inches(4.95), Inches(3.9), [
            "Questions-reponses",
            "Resume de documents",
            "Aide a la redaction",
            "Generation de code",
            "Conversation assistee",
        ], size=16)

    elif i == 4:
        blocks = [
            ("Intelligence artificielle", "Domaine general des systemes intelligents."),
            ("Machine learning", "Apprentissage a partir des donnees."),
            ("Deep learning", "Reseaux de neurones profonds."),
            ("Transformers et LLM", "Modeles specialises dans le langage."),
        ]
        for j, (a, b) in enumerate(blocks):
            x = 0.95 + j * 3.0
            add_panel(slide, Inches(x), Inches(2.38), Inches(2.55), Inches(2.6), fill=PANEL if j % 2 == 0 else PANEL_ALT)
            add_text(slide, Inches(x + 0.1), Inches(2.56), Inches(2.35), Inches(0.32), a, size=15, bold=True, color=CYAN)
            add_text(slide, Inches(x + 0.1), Inches(3.0), Inches(2.3), Inches(1.35), b, size=12.5, color=MUTED)
            if j < 3:
                add_arrow(slide, Inches(x + 2.65), Inches(3.52))

    elif i == 5:
        add_panel(slide, Inches(0.82), Inches(1.95), Inches(5.92), Inches(4.95))
        add_bullets(slide, Inches(1.0), Inches(2.18), Inches(5.45), Inches(4.2), [
            "Le Transformer a revolutionne le traitement du langage.",
            "Il gere mieux les dependances entre les mots dans une sequence.",
            "Dans une architecture classique, on peut distinguer encodeur et decodeur.",
            "Dans les LLM generatifs, la partie decodeur joue un role central.",
        ], size=16)
        add_image(slide, IMAGES[0], Inches(7.0), Inches(1.95), Inches(5.45), Inches(4.95), "Architecture et generation")

    elif i == 6:
        boxes = [
            ("Contexte", "Exemple: La capitale de la France est", 0.9, 2.35),
            ("Calcul", "Probabilites des tokens suivants", 3.72, 2.65),
            ("Selection", "Le token le plus adapte est retenu", 6.82, 2.2),
            ("Sortie", "Paris", 9.56, 1.95),
        ]
        widths = [2.35, 2.65, 2.2, 1.95]
        for j, (a, b, x, w) in enumerate(zip([b[0] for b in boxes], [b[1] for b in boxes], [b[2] for b in boxes], widths)):
            add_panel(slide, Inches(x), Inches(2.3), Inches(w), Inches(1.12), fill=PANEL if j % 2 == 0 else PANEL_ALT)
            add_text(slide, Inches(x + 0.08), Inches(2.42), Inches(w - 0.16), Inches(0.18), a, size=14.5, bold=True, color=CYAN)
            add_text(slide, Inches(x + 0.08), Inches(2.72), Inches(w - 0.16), Inches(0.42), b, size=11.4, color=MUTED)
            if j < 3:
                add_arrow(slide, Inches(x + w + 0.16), Inches(2.74))
        add_panel(slide, Inches(0.95), Inches(4.3), Inches(11.5), Inches(1.55))
        add_bullets(slide, Inches(1.12), Inches(4.52), Inches(11.1), Inches(1.05), [
            "Chaque nouveau token genere est ajoute au contexte.",
            "Le modele fonctionne donc de maniere autoregressive.",
            "C'est ce mecanisme qui permet de produire des phrases et des paragraphes.",
        ], size=16)

    elif i == 7:
        stages = [
            ("Pre-entrainement", "Apprentissage sur un tres grand corpus brut."),
            ("Affinage supervise", "Apprentissage du suivi d'instructions."),
            ("Alignement", "Ajustement pour obtenir des reponses plus utiles."),
        ]
        for j, (a, b) in enumerate(stages):
            x = 0.92 + j * 4.08
            add_panel(slide, Inches(x), Inches(2.18), Inches(3.45), Inches(2.42), fill=PANEL if j == 0 else PANEL_ALT)
            add_text(slide, Inches(x + 0.1), Inches(2.38), Inches(3.2), Inches(0.2), a, size=15, bold=True, color=CYAN)
            add_text(slide, Inches(x + 0.1), Inches(2.78), Inches(3.15), Inches(1.15), b, size=12.5, color=MUTED)
            if j < 2:
                add_arrow(slide, Inches(x + 3.56), Inches(3.2))
        add_text(slide, Inches(1.05), Inches(5.14), Inches(11.15), Inches(0.6), "Un modele de base complete du texte, alors que les etapes suivantes l'aident a mieux se comporter comme assistant.", size=18, bold=True, align=PP_ALIGN.CENTER)

    elif i == 8:
        add_panel(slide, Inches(0.82), Inches(1.95), Inches(5.95), Inches(4.95))
        add_bullets(slide, Inches(1.0), Inches(2.18), Inches(5.5), Inches(4.2), [
            "Le modele apprend a partir de textes de grande ampleur.",
            "Plus le corpus est riche et divers, plus le modele couvre de situations.",
            "Un corpus pauvre ou sale limite la qualite des reponses.",
            "La donnee est donc une matiere premiere strategique.",
        ], size=16)
        add_image(slide, IMAGES[1], Inches(7.0), Inches(1.95), Inches(5.45), Inches(4.95), "Donnees et preparation")

    elif i == 9:
        blocks = [
            ("Sources", "Pages web, articles, livres, documentation, code."),
            ("Diversite", "Plusieurs domaines et styles de langue."),
            ("Pertinence", "Toutes les donnees disponibles ne sont pas utiles."),
            ("Qualite finale", "Le corpus doit rester exploitable et coherent."),
        ]
        for j, (a, b) in enumerate(blocks):
            x = 0.95 + j * 3.0
            add_panel(slide, Inches(x), Inches(2.18), Inches(2.55), Inches(2.55), fill=PANEL if j % 2 == 0 else PANEL_ALT)
            add_text(slide, Inches(x + 0.1), Inches(2.36), Inches(2.35), Inches(0.2), a, size=15, bold=True, color=CYAN)
            add_text(slide, Inches(x + 0.1), Inches(2.74), Inches(2.3), Inches(1.2), b, size=12.4, color=MUTED)

    elif i == 10:
        add_bullets(slide, Inches(0.95), Inches(2.08), Inches(5.8), Inches(4.7), [
            "Suppression du bruit inutile, notamment certaines portions de HTML.",
            "Retrait des contenus peu fiables ou peu lisibles.",
            "Reduction des contenus toxiques ou excessivement biaises.",
            "Deduplication pour eviter les repetitions et enrichir la diversite.",
            "Selection de textes plus representatifs de la langue.",
        ], size=16)
        add_panel(slide, Inches(7.0), Inches(2.0), Inches(5.45), Inches(4.8))
        add_text(slide, Inches(7.18), Inches(2.24), Inches(5.0), Inches(0.24), "Pourquoi cette etape est cruciale", size=18, bold=True, color=CYAN)
        add_text(slide, Inches(7.18), Inches(2.7), Inches(5.0), Inches(3.35), "Un modele entraine sur des donnees mal filtrees risque de produire des reponses moins fiables, moins precises, plus biaisees et moins utiles. Le nettoyage est donc une etape fondamentale de la qualite finale.", size=16, color=MUTED)

    elif i == 11:
        add_panel(slide, Inches(0.82), Inches(1.95), Inches(11.75), Inches(4.95))
        headers = ["Approche", "Principe", "Atout", "Limite"]
        lefts = [0.98, 3.08, 6.0, 8.95]
        widths = [1.8, 2.65, 2.7, 3.25]
        for h, left, w in zip(headers, lefts, widths):
            add_panel(slide, Inches(left), Inches(2.15), Inches(w), Inches(0.4), fill=PANEL_ALT, line=CYAN)
            add_text(slide, Inches(left + 0.04), Inches(2.19), Inches(w - 0.08), Inches(0.18), h, size=12.2, bold=True, color=CYAN, align=PP_ALIGN.CENTER)
        rows = [
            ("Par mots", "Chaque mot devient un token.", "Bonne intuition.", "Mots inconnus et grand vocabulaire."),
            ("Par caracteres", "Chaque caractere devient un token.", "Petit vocabulaire.", "Sequences longues et peu de sens."),
            ("Par sous-mots", "Decoupage en segments frequents.", "Compromis efficace.", "Depend du tokenizer appris."),
        ]
        for r, row in enumerate(rows):
            y = 2.72 + r * 1.07
            for txt, left, w in zip(row, lefts, widths):
                add_panel(slide, Inches(left), Inches(y), Inches(w), Inches(0.82), fill=PANEL if r % 2 == 0 else SOFT)
                add_text(slide, Inches(left + 0.04), Inches(y + 0.08), Inches(w - 0.08), Inches(0.58), txt, size=12.2, bold=(left == lefts[0]))

    elif i == 12:
        cards = [
            ("Vocabulaire", "Chaque token est associe a un identifiant dans un vocabulaire."),
            ("Encodage", "Le texte devient une suite de tokens utilisables par le modele."),
            ("Preparation", "Cette suite de tokens alimente les couches du modele."),
        ]
        for j, (a, b) in enumerate(cards):
            x = 1.0 + j * 4.0
            add_panel(slide, Inches(x), Inches(2.25), Inches(3.25), Inches(2.45), fill=PANEL if j % 2 == 0 else PANEL_ALT)
            add_text(slide, Inches(x + 0.1), Inches(2.42), Inches(3.0), Inches(0.2), a, size=16, bold=True, color=CYAN)
            add_text(slide, Inches(x + 0.1), Inches(2.82), Inches(2.95), Inches(1.15), b, size=12.8, color=MUTED)

    elif i == 13:
        add_panel(slide, Inches(0.85), Inches(1.95), Inches(5.95), Inches(4.95))
        add_bullets(slide, Inches(1.04), Inches(2.18), Inches(5.5), Inches(4.2), [
            "Le BPE utilise des sous-unites frequentes plutot que seulement des mots entiers.",
            "Il gere mieux les mots rares et les formes inconnues.",
            "Il limite la taille du vocabulaire tout en gardant une bonne couverture.",
            "Il est tres adapte aux grands modeles de langage.",
        ], size=16)
        add_image(slide, IMAGES[1], Inches(7.0), Inches(1.95), Inches(5.45), Inches(4.95), "Illustration de la tokenisation")

    elif i == 14:
        vals = [("system", "Cadre ou consigne generale."), ("user", "Message utilisateur."), ("assistant", "Reponse du modele."), ("EOS", "Fin de sequence.")]
        for j, (a, b) in enumerate(vals):
            x = 0.95 + j * 3.03
            add_panel(slide, Inches(x), Inches(2.28), Inches(2.55), Inches(2.3), fill=PANEL if j % 2 == 0 else PANEL_ALT)
            add_text(slide, Inches(x + 0.1), Inches(2.46), Inches(2.35), Inches(0.2), a, size=16, bold=True, color=CYAN, align=PP_ALIGN.CENTER)
            add_text(slide, Inches(x + 0.1), Inches(2.93), Inches(2.3), Inches(0.98), b, size=12.4, color=MUTED, align=PP_ALIGN.CENTER)
        add_text(slide, Inches(1.0), Inches(5.12), Inches(11.0), Inches(0.6), "Ces tokens structurent les sequences et aident le modele a reconnaitre le role de chaque segment de texte.", size=18, bold=True, align=PP_ALIGN.CENTER)

    elif i == 15:
        add_panel(slide, Inches(1.0), Inches(2.25), Inches(2.7), Inches(1.2))
        add_panel(slide, Inches(4.2), Inches(2.25), Inches(3.0), Inches(1.2), fill=PANEL_ALT)
        add_panel(slide, Inches(7.7), Inches(2.25), Inches(2.9), Inches(1.2), fill=SOFT)
        add_text(slide, Inches(1.12), Inches(2.4), Inches(2.45), Inches(0.18), "Entree", size=15, bold=True, color=CYAN)
        add_text(slide, Inches(1.12), Inches(2.76), Inches(2.45), Inches(0.24), "le chat dort sur le canape", size=12)
        add_text(slide, Inches(4.34), Inches(2.4), Inches(2.6), Inches(0.18), "Cible", size=15, bold=True, color=CYAN)
        add_text(slide, Inches(4.34), Inches(2.76), Inches(2.6), Inches(0.24), "chat dort sur le canape <suivant>", size=12)
        add_text(slide, Inches(7.84), Inches(2.4), Inches(2.55), Inches(0.18), "Objectif", size=15, bold=True, color=CYAN)
        add_text(slide, Inches(7.84), Inches(2.76), Inches(2.55), Inches(0.24), "Predire le prochain token", size=12)
        add_arrow(slide, Inches(3.82), Inches(2.72))
        add_arrow(slide, Inches(7.32), Inches(2.72))
        add_panel(slide, Inches(1.0), Inches(4.2), Inches(10.9), Inches(1.5))
        add_bullets(slide, Inches(1.16), Inches(4.44), Inches(10.5), Inches(1.0), [
            "Le contexte a une longueur fixe appelee fenetre de contexte.",
            "Plusieurs sequences peuvent etre traitees ensemble grace au batch size.",
            "Le but final reste toujours la prediction du token suivant.",
        ], size=16)

    elif i == 16:
        stats = [
            ("GPT-2", "Environ 8 millions de pages et 50 257 tokens de vocabulaire."),
            ("Contexte GPT-2", "Fenetre de 1 024 tokens."),
            ("GPT-3", "Ordre de grandeur de 175 milliards de parametres."),
            ("Contexte GPT-3", "Fenetre de 2 048 tokens."),
            ("Corpus filtre", "Ordre de grandeur de centaines de milliards de tokens."),
        ]
        positions = [(0.95, 2.1), (4.25, 2.1), (7.55, 2.1), (2.6, 4.4), (5.9, 4.4)]
        for j, ((a, b), (x, y)) in enumerate(zip(stats, positions)):
            add_panel(slide, Inches(x), Inches(y), Inches(3.0), Inches(1.7), fill=PANEL if j % 2 == 0 else PANEL_ALT)
            add_text(slide, Inches(x + 0.1), Inches(y + 0.16), Inches(2.75), Inches(0.18), a, size=15, bold=True, color=CYAN)
            add_text(slide, Inches(x + 0.1), Inches(y + 0.52), Inches(2.75), Inches(0.7), b, size=12.2, color=MUTED)

    elif i == 17:
        add_panel(slide, Inches(0.88), Inches(2.0), Inches(5.9), Inches(4.9))
        add_bullets(slide, Inches(1.05), Inches(2.22), Inches(5.45), Inches(4.2), [
            "Deux mots avec des nombres proches ne sont pas forcement proches par le sens.",
            "Le modele peut donc etre trompe par de simples proximites numeriques.",
            "Une representation plus riche est necessaire pour encoder correctement la signification.",
        ], size=16)
        add_panel(slide, Inches(7.0), Inches(2.0), Inches(5.45), Inches(4.9), fill=PANEL_ALT)
        add_text(slide, Inches(7.18), Inches(2.26), Inches(5.0), Inches(0.22), "Idee a retenir", size=18, bold=True, color=CYAN)
        add_text(slide, Inches(7.18), Inches(2.76), Inches(5.0), Inches(3.25), "Attribuer seulement un identifiant numerique a un mot ne suffit pas pour transmettre sa signification. C'est pourquoi les LLM modernes utilisent des representations vectorielles apprises.", size=16, color=MUTED)

    elif i == 18:
        cards = [
            ("One-hot encoding", "Vecteurs tres grands et tres creux, sans proximite semantique."),
            ("Bag of words", "Compte les mots mais perd une grande partie de l'ordre et du contexte."),
            ("N-grammes", "Ajoutent un peu de contexte mais deviennent vite lourds et limites."),
        ]
        for j, (a, b) in enumerate(cards):
            x = 0.95 + j * 4.0
            add_panel(slide, Inches(x), Inches(2.2), Inches(3.35), Inches(2.55), fill=PANEL if j % 2 == 0 else PANEL_ALT)
            add_text(slide, Inches(x + 0.1), Inches(2.38), Inches(3.0), Inches(0.2), a, size=15, bold=True, color=CYAN)
            add_text(slide, Inches(x + 0.1), Inches(2.8), Inches(2.95), Inches(1.15), b, size=12.5, color=MUTED)

    elif i == 19:
        add_panel(slide, Inches(0.82), Inches(1.95), Inches(5.85), Inches(4.95))
        add_bullets(slide, Inches(1.0), Inches(2.18), Inches(5.4), Inches(4.2), [
            "Chaque mot ou token est represente par un vecteur dense.",
            "Les mots proches par le sens sont souvent proches dans l'espace vectoriel.",
            "Les embeddings sont bien plus informatifs qu'un simple identifiant.",
            "Ils servent de base aux couches suivantes du modele.",
        ], size=16)
        add_panel(slide, Inches(7.0), Inches(1.95), Inches(5.45), Inches(4.95), fill=PANEL_ALT)
        add_text(slide, Inches(7.18), Inches(2.2), Inches(5.0), Inches(0.2), "Exemples classiques", size=18, bold=True, color=CYAN)
        add_bullets(slide, Inches(7.18), Inches(2.58), Inches(5.0), Inches(1.9), [
            "roi - homme + femme ≈ reine",
            "Pekin - Chine + Japon ≈ Tokyo",
            "Des mots du meme champ lexical se regroupent naturellement",
        ], size=15)
        add_image(slide, IMAGES[2], Inches(7.16), Inches(4.36), Inches(5.1), Inches(2.14), "Embeddings et relations semantiques")

    elif i == 20:
        cards = [
            ("Embeddings", "Representation semantique dense des tokens."),
            ("Position", "Indication de l'ordre des tokens dans la sequence."),
            ("Attention", "Construction d'une representation contextuelle riche."),
            ("Prediction", "Choix du prochain token a generer."),
        ]
        xs = [0.92, 3.72, 6.52, 9.32]
        for j, (a, b) in enumerate(cards):
            add_panel(slide, Inches(xs[j]), Inches(2.2), Inches(2.25), Inches(1.95), fill=PANEL if j % 2 == 0 else PANEL_ALT)
            add_text(slide, Inches(xs[j] + 0.08), Inches(2.36), Inches(2.05), Inches(0.18), a, size=15, bold=True, color=CYAN)
            add_text(slide, Inches(xs[j] + 0.08), Inches(2.76), Inches(2.05), Inches(0.82), b, size=12.2, color=MUTED)
            if j < 3:
                add_arrow(slide, Inches(xs[j] + 2.42), Inches(2.95))
        add_panel(slide, Inches(0.95), Inches(4.8), Inches(11.45), Inches(1.45))
        add_bullets(slide, Inches(1.12), Inches(5.0), Inches(11.0), Inches(0.92), [
            "Un LLM moderne combine la qualite des donnees, une bonne tokenisation, des embeddings efficaces et l'attention.",
            "Ces elements travaillent ensemble pour produire des reponses coherentes, contextuelles et utiles.",
        ], size=16)

    add_footer(slide, i)

prs.save(OUT)
SHORT.write_bytes(OUT.read_bytes())
print(OUT)
print(SHORT)
