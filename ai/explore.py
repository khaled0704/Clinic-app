import pandas as pd 

df = pd.read_csv("data/KaggleV2-May-2016.csv")

print(df.shape)
print(df.dtypes)
print(df.head().T)
print(df.isna().sum())
print(df["No-show"].value_counts(normalize=True))
print(df["Age"].describe())