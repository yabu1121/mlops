from sklearn.datasets import fetch_20newsgroups
from sklearn.feature_extraction.text import TfidfVectorizer

categories = ["sci.space", "rec.autos"]

data = fetch_20newsgroups(subset="train", categories=categories, remove=("headers", "footers", "quotes"))

vectorizer = TfidfVectorizer()

X_train = vectorizer.fit_transform(data.data)

print(X_train.shape)

print(data.data[0])
print(data.target_names[data.target[0]])
