from sklearn.datasets import fetch_20newsgroups
from sklearn.linear_model import LogisticRegression
from sklearn.feature_extraction.text import TfidfVectorizer

categories = ["sci.space", "rec.autos"]

data = fetch_20newsgroups(subset="train", categories=categories, remove=("headers", "footers", "quotes"))

vectorizer = TfidfVectorizer()

X_train = vectorizer.fit_transform(data.data)
y_train = data.target

model = LogisticRegression()
model.fit(X_train, y_train)

print(model.score(X_train, y_train))

print(X_train.shape)
