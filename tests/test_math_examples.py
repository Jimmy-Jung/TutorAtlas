"""JunyoungJung · 2026-12-15 — 수학 그림에서 바꾼 조건을 같은 Python 예제로 비교한다."""
from pathlib import Path
import subprocess
import sys
import unittest

EXAMPLES = Path(__file__).resolve().parents[1] / "practice/foundations"


class MathExamples(unittest.TestCase):
    def run_example(self, name):
        return subprocess.check_output(
            [sys.executable, EXAMPLES / f"{name}.py"], text=True, stderr=subprocess.STDOUT
        ).splitlines()

    def test_matrix_rows_give_one_score_per_paragraph(self):
        self.assertEqual(self.run_example("matrices"), [
            "[1, 0] 잎 2 뿌리 0", "[1, 1] 잎 3 뿌리 2", "[0, 1] 잎 1 뿌리 2",
        ])

    def test_softmax_and_negative_log_loss(self):
        self.assertEqual(self.run_example("exponents"), [
            "[2, 1] 뿌리 73.1% 손실 0.313", "[1, 1] 뿌리 50.0% 손실 0.693",
            "[0, 1] 뿌리 26.9% 손실 1.313",
        ])

    def test_better_guessing_weakens_evidence_of_mastery(self):
        self.assertEqual(self.run_example("probability"), [
            "추측 0.2 정답 0.48 정답 후 숙달 75%", "추측 0.4 정답 0.60 정답 후 숙달 60%",
            "추측 0.9 정답 0.90 정답 후 숙달 40%",
        ])

    def test_large_step_can_increase_loss(self):
        self.assertEqual(self.run_example("gradient"), [
            "학습률 0.1 가중치 2.8 손실 0.16", "학습률 0.125 가중치 3 손실 0",
            "학습률 0.3 가중치 4.4 손실 7.84",
        ])

    def test_long_wait_affects_mean_and_spread_but_not_median(self):
        self.assertEqual(self.run_example("wait_times"), [
            "[1, 2, 3] 평균 2 중앙값 2 범위 2", "[1, 2, 6] 평균 3 중앙값 2 범위 5",
            "[1, 2, 12] 평균 5 중앙값 2 범위 11",
        ])
