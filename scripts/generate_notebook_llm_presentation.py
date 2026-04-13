from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_AUTO_SHAPE_TYPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt


BASE = Path(__file__).resolve().parents[1]
OUT = BASE / "docs" / "presentations" / "presentation_llm_theme_cahier.pptx"
SHORT = BASE / "presentation-theme-cahier.pptx"
OUT.parent.mkdir(parents=True, exist_ok=True)

BG = RGBColor(250, 249, 244)
PAPER = RGBColor(255, 253, 248)
LINE = RGBColor(218, 228, 235)
TITLE = RGBColor(43, 77, 117)
TEXT = RGBColor(67, 84, 96)
MUTED = RGBColor(114, 132, 145)
ACCENT = RGBColor(141, 196, 205)
ACCENT_2 = RGBColor(208, 232, 236)
ACCENT_3 = RGBColor(228, 240, 243)
ACCENT_4 = RGBColor(191, 221, 228)
ACCENT_5 = RGBColor(233, 245, 247)
RING = RGBColor(160, 174, 183)

IMAGES = [
    BASE / "docs" / "presentations" / "assets" / "video1_NLOBYtfdxuM.jpg",
    BASE / "docs" / "presentations" / "assets" / "video2_bNjVxUDZQfM.jpg",
    BASE / "docs" / "presentations" / "assets" / "video3_hVM8qGRTaOA.jpg",
]


SLIDES = [
    {
        "title": "Comprendre les grands modeles de langage",
        "subtitle": "Cours de synthese sur les LLM, la tokenisation, les embeddings et la generation de texte.",
        "layout": "cover",
        "bullets": [
            "Support clair, pedagogique et pret a presenter.",
            "Approche progressive: notions de base, mecanismes internes et logique d'apprentissage.",
            "Objectif: comprendre comment un LLM passe de la donnee brute a la generation de texte.",
            "Style cahier moderne, academique et visuellement attractif.",
        ],
    },
    {
        "title": "Plan du cours",
        "subtitle": "Le contenu suit un chemin logique, de la definition du LLM jusqu'a la synthese finale.",
        "layout": "image_right",
        "bullets": [
            "Definition et place des LLM dans l'intelligence artificielle",
            "Architecture Transformer et prediction du prochain token",
            "Corpus, qualite des donnees et nettoyage",
            "Tokenisation et Byte Pair Encoding",
            "Embeddings, position et attention",
            "Synthese generale",
            "Vision globale du pipeline d'entrainement et d'inference",
        ],
        "image": 1,
    },
    {
        "title": "Definition d'un LLM",
        "subtitle": "Un LLM est un modele de deep learning specialise dans la comprehension et la generation du texte.",
        "layout": "two_col",
        "left_title": "Definition",
        "left_bullets": [
            "Un LLM traite du langage naturel sous forme numerique.",
            "Il peut generer, completer, reformuler ou resumer un texte.",
            "Il apprend des regularites linguistiques a partir de grands corpus.",
            "Son comportement emerge de l'apprentissage statistique du langage.",
        ],
        "right_title": "Usages",
        "right_bullets": [
            "Questions-reponses",
            "Resume et reformulation",
            "Traduction et redaction",
            "Generation de code",
            "Conversation assistee",
            "Aide a l'explication et a la structuration d'idees",
        ],
    },
    {
        "title": "Place des LLM dans l'intelligence artificielle",
        "subtitle": "Les LLM appartiennent a une famille precise de modeles au sein de l'IA.",
        "layout": "cards4",
        "cards": [
            ("Intelligence artificielle", "Domaine general des systemes capables de realiser des taches intelligentes."),
            ("Machine learning", "Apprentissage automatique a partir des donnees."),
            ("Deep learning", "Sous-ensemble base sur les reseaux de neurones profonds."),
            ("Transformers et LLM", "Modeles specialises dans le traitement du langage."),
        ],
    },
    {
        "title": "Architecture Transformer",
        "subtitle": "Le Transformer constitue la base des grands modeles de langage modernes.",
        "layout": "image_left",
        "bullets": [
            "Il gere efficacement les relations entre les mots d'une sequence.",
            "Il a marque une rupture importante dans le traitement automatique du langage.",
            "Dans les LLM generatifs, la partie decodeur joue un role central.",
            "Cette architecture prepare le terrain pour la prediction autoregressive.",
            "Elle permet de mieux exploiter le contexte que des approches plus anciennes.",
        ],
        "image": 0,
    },
    {
        "title": "Prediction du prochain token",
        "subtitle": "Le principe central des LLM est de predire le mot ou le segment le plus probable a la suite d'un contexte donne.",
        "layout": "flow4",
        "flow": [
            ("Contexte", "Exemple: La capitale de la France est"),
            ("Calcul", "Le modele estime les probabilites possibles"),
            ("Selection", "Le token le plus adapte est choisi"),
            ("Sortie", "Paris"),
        ],
        "footer_box": [
            "Chaque nouveau token est ajoute au contexte.",
            "Le modele fonctionne de maniere autoregressive.",
            "Ce mecanisme permet de generer des phrases completes.",
            "La qualite de la prediction depend directement du contexte disponible.",
        ],
    },
    {
        "title": "Du modele de base a l'assistant",
        "subtitle": "Un modele de base n'est pas automatiquement un assistant conversationnel performant.",
        "layout": "cards3",
        "cards": [
            ("Pre-entrainement", "Apprentissage sur un tres grand corpus brut afin d'acquerir les regularites du langage, du style et de la structure des phrases."),
            ("Affinage supervise", "Exemples structures pour apprendre a suivre des instructions, repondre proprement et adopter un format utile."),
            ("Alignement", "Ajustements visant des reponses plus utiles, plus sures et plus adaptees aux attentes humaines."),
        ],
        "bottom_note": "Le modele de base apprend surtout a completer du texte; les etapes suivantes l'orientent vers un usage conversationnel.",
    },
    {
        "title": "Importance des donnees",
        "subtitle": "La qualite du modele depend fortement de la qualite du corpus d'entrainement.",
        "layout": "image_right",
        "bullets": [
            "Le modele apprend a partir de textes de grande ampleur.",
            "Plus le corpus est riche et divers, plus la couverture linguistique s'ameliore.",
            "Un corpus pauvre ou mal prepare limite la qualite des reponses.",
            "La donnee constitue donc une ressource strategique.",
            "La diversite des donnees aide le modele a mieux generaliser sur des sujets varies.",
        ],
        "image": 1,
    },
    {
        "title": "Composition d'un corpus",
        "subtitle": "Un bon corpus doit etre vaste, varie, pertinent et exploitable.",
        "layout": "cards4",
        "cards": [
            ("Sources", "Pages web, articles, livres, documentation, code et autres textes representatifs."),
            ("Diversite", "Plusieurs domaines, styles, niveaux de langue et formes d'ecriture."),
            ("Pertinence", "Toutes les donnees disponibles ne sont pas utiles a l'entrainement du modele."),
            ("Qualite finale", "Le corpus doit rester coherent, lisible, exploitable et suffisamment varie."),
        ],
    },
    {
        "title": "Nettoyage et filtrage",
        "subtitle": "Les donnees brutes doivent etre preparees avant d'etre donnees au modele.",
        "layout": "two_col",
        "left_title": "Operations necessaires",
        "left_bullets": [
            "Suppression du bruit inutile",
            "Retrait des contenus peu fiables",
            "Reduction des contenus toxiques ou excessivement biaises",
            "Deduplication et enrichissement de la diversite",
            "Selection de textes representatifs",
            "Conservation des parties textuelles vraiment exploitables",
        ],
        "right_title": "Pourquoi c'est crucial",
        "right_text": "Un modele entraine sur des donnees mal filtrees risque de produire des reponses moins fiables, moins precises et moins utiles. Le nettoyage est donc une etape essentielle de la qualite finale, car il influence directement la robustesse du systeme.",
    },
    {
        "title": "Tokenisation",
        "subtitle": "Avant l'entrainement, le texte doit etre transforme en unites manipulables appelees tokens.",
        "layout": "table",
        "headers": ["Approche", "Principe", "Atout", "Limite"],
        "rows": [
            ["Par mots", "Chaque mot devient un token.", "Bonne intuition linguistique.", "Grand vocabulaire et gestion difficile des mots inconnus."],
            ["Par caracteres", "Chaque caractere devient un token.", "Petit vocabulaire.", "Sequences plus longues et moins riches en sens."],
            ["Par sous-mots", "Decoupage en segments frequents.", "Compromis efficace et flexible.", "Depend d'un tokenizer appris."],
        ],
    },
    {
        "title": "Pourquoi la tokenisation est indispensable",
        "subtitle": "Le modele ne traite pas directement des phrases humaines mais des representations structurees.",
        "layout": "cards3",
        "cards": [
            ("Vocabulaire", "Chaque token correspond a un identifiant dans un vocabulaire organise."),
            ("Encodage", "Le texte devient une suite de tokens exploitable par le modele."),
            ("Preparation", "Cette suite alimente ensuite les couches d'apprentissage et de prediction."),
        ],
    },
    {
        "title": "Byte Pair Encoding",
        "subtitle": "Le BPE constitue une solution efficace pour equilibrer couverture lexicale et taille du vocabulaire.",
        "layout": "image_left",
        "bullets": [
            "Le BPE utilise des sous-unites frequentes plutot que seulement des mots entiers.",
            "Il gere mieux les mots rares et les formes inconnues.",
            "Il limite la taille du vocabulaire tout en gardant une bonne couverture.",
            "Il est particulierement adapte aux grands modeles de langage.",
            "Il constitue un compromis important entre efficacite et expressivite.",
        ],
        "image": 1,
    },
    {
        "title": "Tokens speciaux",
        "subtitle": "Certains tokens ne representent pas des mots ordinaires mais des marqueurs de structure.",
        "layout": "cards4",
        "cards": [
            ("system", "Cadre ou consigne generale."),
            ("user", "Message utilisateur."),
            ("assistant", "Reponse du modele."),
            ("EOS", "Fin de sequence."),
        ],
        "bottom_note": "Ces marqueurs structurent les sequences et aident le modele a reconnaitre le role de chaque segment de texte.",
    },
    {
        "title": "Format d'entrainement",
        "subtitle": "Le modele apprend souvent a partir d'une sequence d'entree et d'une cible decalee d'un token.",
        "layout": "flow3",
        "flow": [
            ("Entree", "le chat dort sur le canape"),
            ("Cible", "chat dort sur le canape <suivant>"),
            ("Objectif", "Predire le prochain token"),
        ],
        "footer_box": [
            "Le contexte possede une longueur fixe.",
            "Plusieurs sequences peuvent etre traitees ensemble dans un batch.",
            "L'objectif reste toujours la prediction du token suivant.",
            "La cible est souvent le meme texte, mais decale d'une position.",
        ],
    },
    {
        "title": "Ordres de grandeur",
        "subtitle": "Quelques chiffres permettent de mesurer l'echelle des modeles de langage.",
        "layout": "cards5",
        "cards": [
            ("GPT-2", "Environ 8 millions de pages et 50 257 tokens de vocabulaire."),
            ("Contexte GPT-2", "Fenetre de 1 024 tokens."),
            ("GPT-3", "Ordre de grandeur de 175 milliards de parametres."),
            ("Contexte GPT-3", "Fenetre de 2 048 tokens."),
            ("Corpus filtre", "Ordre de grandeur de centaines de milliards de tokens apres selection et filtrage."),
        ],
    },
    {
        "title": "Pourquoi les identifiants simples ne suffisent pas",
        "subtitle": "Attribuer un simple numero a chaque mot ne permet pas de capter correctement le sens.",
        "layout": "two_col",
        "left_title": "Probleme",
        "left_bullets": [
            "Deux mots proches numeriquement ne sont pas forcement proches par le sens.",
            "Le modele peut etre trompe par de simples proximites numeriques.",
            "Une representation plus riche est donc necessaire.",
            "Le sens ne peut pas etre encode correctement par un simple rang numerique.",
        ],
        "right_title": "Idee a retenir",
        "right_text": "Attribuer un identifiant numerique a un mot ne suffit pas pour transmettre sa signification. C'est pourquoi les LLM modernes utilisent des representations vectorielles apprises, capables de refleter des relations semantiques plus fines.",
    },
    {
        "title": "Limites du one-hot encoding et des n-grammes",
        "subtitle": "Ces approches sont utiles pour comprendre l'evolution historique des representations, mais restent insuffisantes pour les LLM modernes.",
        "layout": "cards3",
        "cards": [
            ("One-hot encoding", "Vecteurs tres grands et tres creux, sans proximite semantique exploitable."),
            ("Bag of words", "Compte les mots mais perd une grande partie de l'ordre et du contexte reel."),
            ("N-grammes", "Ajoutent un peu de contexte mais deviennent vite lourds, limites et peu flexibles."),
        ],
    },
    {
        "title": "Embeddings et espace semantique",
        "subtitle": "Les embeddings donnent une representation dense, compacte et riche du sens des mots ou des tokens.",
        "layout": "image_right",
        "bullets": [
            "Chaque mot ou token est represente par un vecteur dense.",
            "Les mots proches par le sens se retrouvent souvent proches dans l'espace vectoriel.",
            "Les embeddings sont plus informatifs qu'un simple identifiant ou qu'un vecteur one-hot.",
            "Ils servent de base aux couches suivantes du modele.",
            "Des analogies semantiques peuvent etre observees dans cet espace.",
            "Ils permettent au modele de mieux capter les ressemblances et certaines relations conceptuelles.",
        ],
        "image": 2,
    },
    {
        "title": "Synthese finale",
        "subtitle": "Un LLM moderne repose sur plusieurs briques qui travaillent ensemble de maniere coherente.",
        "layout": "flow4",
        "flow": [
            ("Donnees", "Corpus prepare, filtre et diversifie"),
            ("Tokens", "Representation structuree du texte"),
            ("Embeddings", "Representation dense et semantique"),
            ("Prediction", "Generation du prochain token"),
        ],
        "footer_box": [
            "La qualite des donnees influence directement la qualite du modele.",
            "La tokenisation structure le texte pour le rendre exploitable.",
            "Les embeddings et l'attention rendent possible une generation contextuelle.",
            "L'ensemble de ces etapes construit progressivement l'intelligence linguistique du modele.",
        ],
    },
]


SECTION_LABELS = [
    "Introduction",
    "Introduction",
    "Bases",
    "Bases",
    "Architecture",
    "Architecture",
    "Entrainement",
    "Donnees",
    "Donnees",
    "Donnees",
    "Tokenisation",
    "Tokenisation",
    "Tokenisation",
    "Structure",
    "Entrainement",
    "Echelle",
    "Representations",
    "Representations",
    "Representations",
    "Synthese",
]


def add_grid(slide):
    for x in range(1, 13):
        line = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.RECTANGLE, Inches(x), Inches(0.4), Inches(0.01), Inches(6.45))
        line.fill.solid()
        line.fill.fore_color.rgb = RGBColor(244, 247, 249)
        line.line.fill.background()
    for y in [1.1, 1.8, 2.5, 3.2, 3.9, 4.6, 5.3, 6.0]:
        line = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.RECTANGLE, Inches(0.35), Inches(y), Inches(12.4), Inches(0.01))
        line.fill.solid()
        line.fill.fore_color.rgb = LINE
        line.line.fill.background()


def add_spiral(slide):
    for i in range(11):
        x = 0.65 + i * 1.05
        ring = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.OVAL, Inches(x), Inches(0.1), Inches(0.18), Inches(0.18))
        ring.fill.solid()
        ring.fill.fore_color.rgb = PAPER
        ring.line.color.rgb = RING
        ring.line.width = Pt(1.4)


def add_title(slide, title, subtitle):
    add_textbox(slide, 0.72, 0.45, 11.2, 0.48, title, 24, TITLE, True, PP_ALIGN.CENTER)
    add_textbox(slide, 1.1, 0.95, 10.5, 0.22, subtitle, 11.5, MUTED, False, PP_ALIGN.CENTER)


def add_section_tag(slide, label):
    add_panel(slide, 10.75, 0.42, 1.45, 0.34, ACCENT_2)
    add_textbox(slide, 10.84, 0.47, 1.27, 0.16, label, 10, TITLE, True, PP_ALIGN.CENTER)


def add_notebook_decor(slide):
    left_bar = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.RECTANGLE, Inches(0.48), Inches(0.35), Inches(0.04), Inches(6.55))
    left_bar.fill.solid()
    left_bar.fill.fore_color.rgb = ACCENT_4
    left_bar.line.fill.background()
    margin_line = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.RECTANGLE, Inches(1.08), Inches(1.2), Inches(0.015), Inches(5.55))
    margin_line.fill.solid()
    margin_line.fill.fore_color.rgb = RGBColor(236, 191, 191)
    margin_line.line.fill.background()
    for y in [1.55, 2.95, 4.35, 5.75]:
        sticker = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.ROUNDED_RECTANGLE, Inches(12.05), Inches(y), Inches(0.34), Inches(0.16))
        sticker.fill.solid()
        sticker.fill.fore_color.rgb = ACCENT_2
        sticker.line.color.rgb = ACCENT_2


def add_mini_icon_row(slide):
    symbols = ["Cours", "Notes", "Schema"]
    for i, label in enumerate(symbols):
        add_panel(slide, 0.78 + i * 1.25, 1.32, 1.0, 0.26, ACCENT_5)
        add_textbox(slide, 0.84 + i * 1.25, 1.37, 0.88, 0.12, label, 9.2, MUTED, True, PP_ALIGN.CENTER)


def add_textbox(slide, left, top, width, height, text, size=18, color=TEXT, bold=False, align=PP_ALIGN.LEFT):
    s = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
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


def add_bullet_box(slide, left, top, width, height, title, bullets, fill=ACCENT_3):
    add_panel(slide, left, top, width, height, fill)
    add_textbox(slide, left + 0.12, top + 0.08, width - 0.24, 0.22, title, 16, TITLE, True)
    s = slide.shapes.add_textbox(Inches(left + 0.1), Inches(top + 0.4), Inches(width - 0.2), Inches(height - 0.5))
    tf = s.text_frame
    tf.clear()
    tf.word_wrap = True
    tf.margin_left = Inches(0.08)
    tf.margin_right = Inches(0.03)
    for i, item in enumerate(bullets):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = item
        p.space_after = Pt(6)
        p.font.name = "Aptos"
        p.font.size = Pt(14.5)
        p.font.color.rgb = TEXT


def add_panel(slide, left, top, width, height, fill=PAPER):
    s = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
    s.fill.solid()
    s.fill.fore_color.rgb = fill
    s.line.color.rgb = LINE
    s.line.width = Pt(1)
    return s


def add_image(slide, idx, left, top, width, height, caption="Illustration de cours"):
    add_panel(slide, left, top, width, height, ACCENT_3)
    path = IMAGES[idx]
    if path.exists():
        slide.shapes.add_picture(str(path), Inches(left + 0.08), Inches(top + 0.08), width=Inches(width - 0.16), height=Inches(height - 0.34))
    add_textbox(slide, left + 0.08, top + height - 0.2, width - 0.16, 0.12, caption, 9, MUTED, False, PP_ALIGN.CENTER)


def add_footer(slide, page):
    add_textbox(slide, 0.7, 7.0, 7.5, 0.14, "Presentation academique sur les grands modeles de langage", 9, MUTED)
    add_textbox(slide, 12.0, 6.98, 0.3, 0.14, str(page), 10, TITLE, True, PP_ALIGN.RIGHT)


def add_flow(slide, items, y=2.3):
    widths = [2.4, 2.5, 2.3, 2.1]
    xs = [0.85, 3.7, 6.65, 9.4]
    for i, item in enumerate(items):
        add_panel(slide, xs[i], y, widths[i], 1.1, ACCENT_3 if i % 2 == 0 else ACCENT_2)
        add_textbox(slide, xs[i] + 0.08, y + 0.08, widths[i] - 0.16, 0.18, item[0], 14.5, TITLE, True)
        add_textbox(slide, xs[i] + 0.08, y + 0.38, widths[i] - 0.16, 0.5, item[1], 11.8, TEXT)
        if i < len(items) - 1:
            arrow = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.CHEVRON, Inches(xs[i] + widths[i] + 0.15), Inches(y + 0.42), Inches(0.32), Inches(0.2))
            arrow.fill.solid()
            arrow.fill.fore_color.rgb = ACCENT
            arrow.line.color.rgb = ACCENT


prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
blank = prs.slide_layouts[6]

for i, data in enumerate(SLIDES, start=1):
    slide = prs.slides.add_slide(blank)
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = BG
    paper = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.ROUNDED_RECTANGLE, Inches(0.25), Inches(0.22), Inches(12.85), Inches(6.9))
    paper.fill.solid()
    paper.fill.fore_color.rgb = BG
    paper.line.fill.background()

    add_panel(slide, 0.35, 0.25, 12.55, 6.75, PAPER)
    add_grid(slide)
    add_spiral(slide)
    add_notebook_decor(slide)
    add_title(slide, data["title"], data["subtitle"])
    add_section_tag(slide, SECTION_LABELS[i - 1])
    add_mini_icon_row(slide)

    layout = data["layout"]
    if layout == "cover":
        add_bullet_box(slide, 0.8, 2.15, 5.55, 3.25, "Objectifs du support", data["bullets"], ACCENT_3)
        add_image(slide, 0, 7.0, 1.9, 5.0, 3.9, "Style moderne et pedagogique")
    elif layout == "image_right":
        add_bullet_box(slide, 0.78, 1.95, 6.05, 4.95, "Points essentiels", data["bullets"], ACCENT_3)
        add_image(slide, data["image"], 7.05, 1.95, 5.1, 4.95)
    elif layout == "image_left":
        add_image(slide, data["image"], 0.78, 1.95, 4.95, 4.95)
        add_bullet_box(slide, 5.95, 1.95, 6.2, 4.95, "Elements a retenir", data["bullets"], ACCENT_3)
    elif layout == "two_col":
        add_bullet_box(slide, 0.8, 1.95, 5.8, 4.95, data["left_title"], data["left_bullets"], ACCENT_3)
        add_panel(slide, 6.9, 1.95, 5.3, 4.95, ACCENT_2)
        add_textbox(slide, 7.05, 2.05, 5.0, 0.22, data["right_title"], 16, TITLE, True)
        if "right_bullets" in data:
            add_bullet_box(slide, 6.9, 1.95, 5.3, 4.95, data["right_title"], data["right_bullets"], ACCENT_2)
        else:
            add_textbox(slide, 7.08, 2.45, 4.9, 3.8, data["right_text"], 15.5, TEXT)
    elif layout == "cards4":
        for j, card in enumerate(data["cards"]):
            x = 0.8 + j * 3.0
            add_panel(slide, x, 2.25, 2.55, 2.75, ACCENT_3 if j % 2 == 0 else ACCENT_2)
            add_textbox(slide, x + 0.1, 2.38, 2.35, 0.32, card[0], 14.5, TITLE, True)
            add_textbox(slide, x + 0.1, 2.82, 2.3, 1.55, card[1], 12.5, TEXT)
        if "bottom_note" in data:
            add_panel(slide, 0.95, 5.35, 11.2, 0.9, ACCENT_3)
            add_textbox(slide, 1.1, 5.58, 10.9, 0.35, data["bottom_note"], 15.5, TITLE, True, PP_ALIGN.CENTER)
    elif layout == "cards3":
        for j, card in enumerate(data["cards"]):
            x = 0.95 + j * 3.95
            add_panel(slide, x, 2.25, 3.25, 2.7, ACCENT_3 if j % 2 == 0 else ACCENT_2)
            add_textbox(slide, x + 0.1, 2.38, 3.05, 0.26, card[0], 15.5, TITLE, True)
            add_textbox(slide, x + 0.1, 2.84, 3.0, 1.55, card[1], 12.8, TEXT)
        if "bottom_note" in data:
            add_panel(slide, 0.95, 5.35, 11.2, 0.9, ACCENT_3)
            add_textbox(slide, 1.08, 5.58, 11.0, 0.35, data["bottom_note"], 15.2, TITLE, True, PP_ALIGN.CENTER)
    elif layout == "cards5":
        positions = [(0.9, 2.05), (4.1, 2.05), (7.3, 2.05), (2.45, 4.35), (5.65, 4.35)]
        for j, (card, pos) in enumerate(zip(data["cards"], positions)):
            add_panel(slide, pos[0], pos[1], 3.0, 1.7, ACCENT_3 if j % 2 == 0 else ACCENT_2)
            add_textbox(slide, pos[0] + 0.1, pos[1] + 0.12, 2.8, 0.2, card[0], 14.5, TITLE, True)
            add_textbox(slide, pos[0] + 0.1, pos[1] + 0.48, 2.75, 0.72, card[1], 12.2, TEXT)
    elif layout == "flow4":
        add_flow(slide, data["flow"], 2.35)
        add_panel(slide, 0.95, 4.45, 11.2, 1.45, ACCENT_3)
        add_bullet_box(slide, 1.0, 4.5, 11.1, 1.3, "Synthese", data["footer_box"], ACCENT_3)
    elif layout == "flow3":
        items = data["flow"]
        xs = [1.0, 4.2, 7.75]
        widths = [2.7, 3.0, 2.9]
        for j, item in enumerate(items):
            add_panel(slide, xs[j], 2.35, widths[j], 1.2, ACCENT_3 if j % 2 == 0 else ACCENT_2)
            add_textbox(slide, xs[j] + 0.1, 2.48, widths[j] - 0.2, 0.18, item[0], 14.5, TITLE, True)
            add_textbox(slide, xs[j] + 0.1, 2.84, widths[j] - 0.2, 0.28, item[1], 12, TEXT)
            if j < 2:
                arrow = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.CHEVRON, Inches(xs[j] + widths[j] + 0.15), Inches(2.8), Inches(0.32), Inches(0.2))
                arrow.fill.solid()
                arrow.fill.fore_color.rgb = ACCENT
                arrow.line.color.rgb = ACCENT
        add_bullet_box(slide, 1.0, 4.35, 10.9, 1.45, "A retenir", data["footer_box"], ACCENT_3)
    elif layout == "table":
        add_panel(slide, 0.78, 1.95, 11.4, 4.95, ACCENT_3)
        lefts = [0.95, 3.05, 6.0, 8.95]
        widths = [1.8, 2.65, 2.7, 3.0]
        for header, left, width in zip(data["headers"], lefts, widths):
            add_panel(slide, left, 2.15, width, 0.42, ACCENT_2)
            add_textbox(slide, left + 0.04, 2.2, width - 0.08, 0.18, header, 12.2, TITLE, True, PP_ALIGN.CENTER)
        for r, row in enumerate(data["rows"]):
            y = 2.75 + r * 1.1
            for item, left, width in zip(row, lefts, widths):
                add_panel(slide, left, y, width, 0.86, PAPER if r % 2 == 0 else ACCENT_2)
                add_textbox(slide, left + 0.04, y + 0.08, width - 0.08, 0.62, item, 12.2, TEXT, left == lefts[0])

    add_footer(slide, i)

prs.save(OUT)
SHORT.write_bytes(OUT.read_bytes())
print(OUT)
print(SHORT)
