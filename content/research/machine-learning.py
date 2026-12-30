# Can a small network memorise labels that mean nothing?
# A small check of Zhang et al., arXiv 1611.03530, on scikit-learn's digits.
import os
os.environ["OPENBLAS_NUM_THREADS"] = "1"  # faster than many threads on data this small

import numpy as np
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier

SEEDS = range(5)
X, y = load_digits(return_X_y=True)
X = ((X - X.mean()) / X.std()).astype(np.float32)


def run(share, seed):
    rng = np.random.default_rng(seed)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=500, stratify=y, random_state=seed)

    # Swap this share of training labels for random ones. Test labels stay true.
    swap = rng.random(len(y_train)) < share
    y_train = np.where(swap, rng.integers(0, 10, len(y_train)), y_train)

    # One hidden layer of 512 units and no weight decay, trained until it fits.
    net = MLPClassifier((512,), alpha=0, learning_rate_init=0.003, random_state=seed)
    for epoch in range(1, 1001):
        net.partial_fit(X_train, y_train, classes=range(10))
        if net.score(X_train, y_train) == 1:
            break

    # The control: a linear model, given the same labels.
    linear = LogisticRegression(max_iter=1000).fit(X_train, y_train)
    return [100 * net.score(X_train, y_train), 100 * net.score(X_test, y_test), epoch,
            100 * linear.score(X_train, y_train), 100 * linear.score(X_test, y_test)]


if __name__ == "__main__":
    print("random  net train    net test     epochs       linear train  linear test")
    for share in [0, 0.25, 0.5, 0.75, 1]:
        runs = np.array([run(share, seed) for seed in SEEDS])
        cells = [f"{m:.1f} ± {sd:.1f}" for m, sd in zip(runs.mean(0), runs.std(0, ddof=1))]
        print(f"{share:>5.0%}   " + "  ".join(f"{c:<11}" for c in cells), flush=True)
