from sklearn.datasets import fetch_20newsgroups
import pandas as pd

categories = ["sci.space", "rec.autos"]

data = fetch_20newsgroups(subset="train", categories=categories)

print(len(data.data))

labels = pd.Series(data.target)

print(labels.value_counts())

print(data.target_names)

print(data.data[0])
print(data.target_names[data.target[0]])
