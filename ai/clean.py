import pandas as pd 

df = pd.read_csv("data/KaggleV2-May-2016.csv")

df["booked"] = pd.to_datetime(df["ScheduledDay"]).dt.normalize()
df["visit"] = pd.to_datetime(df["AppointmentDay"]).dt.normalize()
df["no_show"] = (df["No-show"] == "Yes").astype(int)

history = df.groupby(["PatientId", "visit"], as_index=False)["no_show"].sum()
history["previous_no_shows"] = history.groupby("PatientId")["no_show"].cumsum()
history = history.drop(columns="no_show").sort_values("visit")

df = pd.merge_asof(
    df.sort_values("booked"),history,
    left_on="booked", right_on="visit", by="PatientId",
    allow_exact_matches=False, suffixes=("", "_past"),
)
df["previous_no_shows"] = df["previous_no_shows"].fillna(0).astype(int)

clean = pd.DataFrame({
    "age": df["Age"],
    "is_female": (df["Gender"] == "F").astype(int),
    "waiting_days": (df["visit"] - df["booked"]).dt.days,
    "previous_no_shows": df["previous_no_shows"],
    "no_show": df["no_show"],
})

before = len(clean)
clean = clean[(clean["age"] >= 0) & (clean["waiting_days"] >= 0)]
print("removed rows:", before - len(clean))
clean.to_csv("data/clean.csv",index= False)

print(clean.groupby(clean["previous_no_shows"].clip(upper=3))["no_show"].mean())