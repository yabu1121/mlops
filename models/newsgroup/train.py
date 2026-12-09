from sklearn.datasets import fetch_20newsgroups
from sklearn.linear_model import LogisticRegression
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import GridSearchCV
import mlflow
import mlflow.sklearn

MIN_TEST_ACCURACY = 0.85
categories = ["sci.space", "rec.autos"]

mlflow.set_experiment("newsgroup-space-vs-autos")

data = fetch_20newsgroups(subset="train", categories=categories, remove=("headers", "footers", "quotes"))
test_data = fetch_20newsgroups(subset="test", categories=categories, remove=("headers", "footers", "quotes"))

y_train = data.target
y_test = test_data.target

pipeline = make_pipeline(TfidfVectorizer(), LogisticRegression())
pipeline.fit(data.data, y_train)

print(pipeline.score(data.data, y_train))
print(pipeline.score(test_data.data, y_test))

param_grid = {
    "logisticregression__C": [1, 10, 100, 1000],
    "tfidfvectorizer__min_df": [1, 2, 5],
}

with mlflow.start_run():
    search = GridSearchCV(pipeline, param_grid, cv=10)
    search.fit(data.data, y_train)

    print(search.best_params_)
    print(search.best_score_)
    test_accuracy = search.score(test_data.data, y_test)
    print(test_accuracy)

    mlflow.log_params(search.best_params_)
    mlflow.log_metric("cv_accuracy", search.best_score_)
    mlflow.log_metric("test_accuracy", test_accuracy)

    if test_accuracy < MIN_TEST_ACCURACY:
        raise SystemExit(f"テスト正解率 {test_accuracy:.3f}が基準{MIN_TEST_ACCURACY}を下回ったので止めます")
        
    mlflow.sklearn.log_model(
        search.best_estimator_,
        name="model",
        registered_model_name="newsgroup-classifier",
        metadata={
            "labels": data.target_names,
            "score": {"name": "test_accuracy", "value": float(test_accuracy)},
        },
    )
