import io
import urllib.request
import zipfile

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GridSearchCV, train_test_split
from sklearn.pipeline import make_pipeline
import mlflow
import mlflow.sklearn

DATA_URL = "https://archive.ics.uci.edu/static/public/228/sms+spam+collection.zip"
MIN_TEST_F1 = 0.85

mlflow.set_experiment("sms-spam")

with urllib.request.urlopen(DATA_URL) as response:
    archive = zipfile.ZipFile(io.BytesIO(response.read()))
lines = archive.read("SMSSpamCollection").decode("utf-8").splitlines()

labels, texts = zip(*(line.split("\t", 1) for line in lines))
y = [1 if label == "spam" else 0 for label in labels]

X_train, X_test, y_train, y_test = train_test_split(
    texts, y, test_size=0.2, random_state=0, stratify=y
)

pipeline = make_pipeline(TfidfVectorizer(), LogisticRegression())
param_grid = {
    "logisticregression__C": [1, 10, 100, 1000],
    "tfidfvectorizer__min_df": [1, 2, 5],
}

with mlflow.start_run():
    search = GridSearchCV(pipeline, param_grid, cv=5, scoring = "f1")
    search.fit(X_train, y_train)
    test_f1 = search.score(X_test, y_test)
    print(search.best_params_, search.best_score_, test_f1)

    mlflow.log_params(search.best_params_)
    mlflow.log_metric("cv_f1", search.best_score_)
    mlflow.log_metric("test_f1", test_f1)

    if test_f1 < MIN_TEST_F1:
        raise SystemExit(f"テストのF1 {test_f1:.3f}が基準 止めます")

    mlflow.sklearn.log_model(
        search.best_estimator_,
        name="model",
        registered_model_name="spam-classifier",
        metadata={
            "labels": ["ham", "spam"],
            "score": {"name": "test_f1", "value": float(test_f1)},
        },
    )
