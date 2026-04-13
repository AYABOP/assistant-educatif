# Module ML - Prediction du niveau d'un etudiant a partir d'un QCM

## 1. Objectif
Ce module a pour but de predire automatiquement le niveau d'un etudiant a partir de ses reponses a un QCM.

Le niveau predit appartient a l'une des trois classes suivantes :
- `debutant`
- `intermediaire`
- `avance`

Ce module est pense pour etre :
- simple a comprendre ;
- facile a presenter oralement ;
- proprement structure ;
- facile a integrer plus tard dans une application principale ou un backend FastAPI.

## 2. Pourquoi c'est un probleme de classification
Le systeme doit attribuer une **classe** parmi un ensemble ferme de categories.

Ici, la sortie attendue n'est pas une note continue, mais une etiquette discrete :
- `debutant`
- `intermediaire`
- `avance`

Il s'agit donc d'un probleme de **classification supervisee**.

## 3. Pipeline global
Le pipeline du module suit les etapes suivantes :

1. generation d'un dataset synthetique realiste ;
2. validation et pretraitement des donnees ;
3. comparaison de plusieurs modeles ;
4. selection du meilleur modele ;
5. sauvegarde du modele entraine ;
6. evaluation detaillee avec metriques et graphiques ;
7. prediction reutilisable sur de nouveaux etudiants.

## 4. Variables utilisees
Le dataset contient :
- `q1` a `q10` : reponses binaires aux questions (`1` bonne reponse, `0` mauvaise reponse)
- `score` : score total
- `score_percentage` : pourcentage de bonnes reponses
- `correct_answers` : nombre de bonnes reponses
- `average_time_per_question` : temps moyen par question
- `temps` : temps total de reponse
- `niveau` : classe cible

## 5. Pourquoi Random Forest reste un bon choix
Le module compare trois modeles :
- `RandomForestClassifier`
- `DecisionTreeClassifier`
- `LogisticRegression`

Le choix final est base sur l'accuracy. Si `RandomForestClassifier` obtient la meilleure performance, il reste le modele principal du projet.

`RandomForestClassifier` est tres pertinent ici parce qu'il :
- fonctionne bien sur des donnees tabulaires ;
- est robuste face au bruit ;
- gere bien des relations non lineaires ;
- fournit l'importance des variables ;
- est facile a expliquer dans un contexte de PFE.

## 6. Structure du dossier

```text
ml/
│
├── data/
│   └── qcm_niveau.csv
│
├── models/
│   ├── best_model.pkl
│   ├── level_model.pkl
│   └── label_encoder.pkl
│
├── reports/
│   ├── metrics_summary.txt
│   ├── model_comparison.csv
│   └── figures/
│
├── src/
│   ├── generate_dataset.py
│   ├── preprocess.py
│   ├── train_model.py
│   ├── evaluate_model.py
│   ├── predict_level.py
│   └── utils.py
│
├── requirements.txt
└── README.md
```

## 7. Installation
Depuis le dossier `ml/` :

```bash
pip install -r requirements.txt
```

## 8. Commandes d'execution

### 8.1 Generer le dataset
```bash
python src/generate_dataset.py
```

### 8.2 Entrainer et comparer les modeles
```bash
python src/train_model.py
```

### 8.3 Evaluer le meilleur modele
```bash
python src/evaluate_model.py
```

### 8.4 Tester des predictions
```bash
python src/predict_level.py
```

## 9. Sorties produites

### Dataset
- `data/qcm_niveau.csv`

### Modeles
- `models/level_model.pkl`
- `models/best_model.pkl`
- `models/label_encoder.pkl`

### Rapports
- `reports/metrics_summary.txt`
- `reports/model_comparison.csv`

### Figures
- `reports/figures/class_distribution.png`
- `reports/figures/feature_importance.png`
- `reports/figures/confusion_matrix.png`

## 10. Metriques d'evaluation
Le module affiche et sauvegarde :
- accuracy
- precision
- recall
- f1-score
- matrice de confusion

Ces metriques permettent d'expliquer les performances du modele de maniere academique et claire.

## 11. Exemple d'utilisation de la prediction
La fonction principale est :

```python
predict_student_level(responses, total_time)
```

Exemple :

```python
from src.predict_level import predict_student_level

result = predict_student_level(
    responses=[1, 0, 1, 1, 0, 1, 1, 0, 1, 1],
    total_time=395.0,
    return_probabilities=True,
)

print(result)
```

## 12. Validation et pretraitement
Le fichier `preprocess.py` contient des fonctions reutilisables pour :
- verifier les colonnes obligatoires ;
- verifier les valeurs manquantes ;
- verifier que `q1` a `q10` sont bien binaires ;
- verifier que les variables derivees sont coherentes.

Cette etape rend le pipeline plus propre, plus robuste et plus professionnel.

## 13. Integration future avec FastAPI ou l'application principale
Ce module peut etre connecte plus tard de plusieurs facons :
- creation d'un endpoint FastAPI qui recoit les reponses QCM ;
- appel de `predict_student_level(...)` dans un service backend ;
- sauvegarde du niveau predit dans la base de donnees ;
- affichage du resultat dans l'application principale.

## 14. Ce qu'on peut expliquer oralement a un professeur
Pour presenter cette partie, on peut expliquer :
1. pourquoi c'est un probleme de classification ;
2. comment les donnees ont ete generees ;
3. quelles variables ont ete utilisees ;
4. pourquoi plusieurs modeles ont ete compares ;
5. pourquoi le meilleur modele a ete retenu ;
6. comment une prediction est produite sur un nouvel etudiant.
