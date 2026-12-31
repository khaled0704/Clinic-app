import pandas as pd 
import joblib
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix,classification_report, roc_auc_score

df = pd.read_csv("data/clean.csv")

X = df[["age","is_female","waiting_days","previous_no_shows"]]
Y = df["no_show"]

X_train,X_test,Y_train,Y_test = train_test_split(
    X,Y, test_size=0.2,stratify=Y,random_state=42
)

model = LogisticRegression(class_weight="balanced")
model.fit(X_train,Y_train)

pred = model.predict(X_test)
proba = model.predict_proba(X_test)[:, 1]

print(confusion_matrix(Y_test, pred))
print(classification_report(Y_test, pred))
print("AUC:",roc_auc_score(Y_test,proba))

joblib.dump(model, "model.joblib")