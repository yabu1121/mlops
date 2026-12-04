from sklearn.datasets import fetch_20newsgroups

categories = ["sci.space", "rec.autos"]

data = fetch_20newsgroups(subset="train", categories=categories)

print(len(data.data))
