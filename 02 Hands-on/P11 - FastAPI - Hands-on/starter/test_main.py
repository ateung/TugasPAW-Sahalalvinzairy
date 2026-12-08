import unittest

from fastapi.testclient import TestClient

from main import app


class TestServerPertama(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.client = TestClient(app)

    def test_beranda(self) -> None:
        response = self.client.get("/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"pesan": "API KRS berjalan"})

    def test_dokumentasi_interaktif(self) -> None:
        response = self.client.get("/docs")

        self.assertEqual(response.status_code, 200)
        self.assertIn("Swagger UI", response.text)


if __name__ == "__main__":
    unittest.main()
