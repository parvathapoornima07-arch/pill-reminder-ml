from flask import Flask, jsonify
import pandas as pd
from sklearn.linear_model import LinearRegression
import random

app = Flask(__name__)

# -----------------------------
# Dummy training data (replace later with real data)
# -----------------------------
data = pd.DataFrame({
    'hour': [8, 12, 19, 8, 12, 19, 8, 12],
    'day':  [1, 1, 1, 2, 2, 2, 3, 3],
    'prev_delay': [10, 20, 5, 15, 25, 8, 12, 18],
    'delay': [12, 25, 8, 18, 30, 10, 15, 22]
})

X = data[['hour', 'day', 'prev_delay']]
y = data['delay']

model = LinearRegression()
model.fit(X, y)

# -----------------------------
# API Endpoint
# -----------------------------
@app.route('/predict')
def predict():
    # Simulated real-time input
    hour = random.choice([8, 12, 19])
    day = random.randint(1, 7)
    prev_delay = random.randint(5, 60)

    prediction = model.predict([[hour, day, prev_delay]])

    return jsonify({
        "hour": hour,
        "day": day,
        "prev_delay": prev_delay,
        "predicted_delay": round(float(prediction[0]), 2)
    })

# -----------------------------
if __name__ == '__main__':
    app.run(debug=True)