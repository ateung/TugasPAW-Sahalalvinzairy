import unittest
from copy import deepcopy

from fastapi.testclient import TestClient

from main import DATA, app

DATA_AWAL = [
    {"kode": "IF25-22014", "nama": "Pengembangan Aplikasi Web", "sks": 3},
    {"kode": "IF25-22017", "nama": "Pengembangan Aplikasi Mobile", "sks": 3},
    {"kode": "IF25-21012", "nama": "Basis Data", "sks": 3},
    {"kode": "IF25-21099", "nama": "Kerja Praktik", "sks": 2},
]


class TestServerPertama(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.client = TestClient(app)

    def setUp(self) -> None:
        DATA[:] = deepcopy(DATA_AWAL)

    def test_beranda(self) -> None:
        response = self.client.get("/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"pesan": "API KRS berjalan"})

    def test_dokumentasi_interaktif(self) -> None:
        response = self.client.get("/docs")

        self.assertEqual(response.status_code, 200)
        self.assertIn("Swagger UI", response.text)

    def test_cors_mengizinkan_nextjs(self) -> None:
        response = self.client.options(
            "/",
            headers={
                "Origin": "http://localhost:3000",
                "Access-Control-Request-Method": "GET",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers["access-control-allow-origin"],
            "http://localhost:3000",
        )

    def test_daftar_matkul_dan_filter_sks(self) -> None:
        semua = self.client.get("/matkul")
        dua_sks = self.client.get("/matkul?sks=2")

        self.assertEqual(semua.status_code, 200)
        self.assertEqual(len(semua.json()), 4)
        self.assertEqual(dua_sks.json()[0]["kode"], "IF25-21099")

        parameter_batas = next(
            parameter
            for parameter in app.openapi()["paths"]["/matkul"]["get"]["parameters"]
            if parameter["name"] == "batas"
        )
        self.assertEqual(parameter_batas["schema"]["default"], 12)

    def test_sks_teks_menghasilkan_422(self) -> None:
        response = self.client.get("/matkul?sks=tiga")

        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.json()["detail"][0]["loc"][-1], "sks")

    def test_detail_matkul_tidak_ada_menghasilkan_404(self) -> None:
        response = self.client.get("/matkul/IF00-00000")

        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json()["detail"], "Mata kuliah tidak ditemukan")

    def test_sapaan_dengan_nama(self) -> None:
        response = self.client.get("/halo/Sahal")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"pesan": "Halo, Sahal!"})

    def test_post_matkul_201(self) -> None:
        response = self.client.post(
            "/matkul",
            json={"kode": "IF25-99999", "nama": "Pemrograman Web", "sks": 3},
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["kode"], "IF25-99999")

    def test_post_matkul_duplikat_409(self) -> None:
        response = self.client.post(
            "/matkul",
            json={"kode": "IF25-22014", "nama": "Mata Kuliah Duplikat", "sks": 3},
        )

        self.assertEqual(response.status_code, 409)

    def test_empat_body_tidak_valid_menghasilkan_422(self) -> None:
        cases = [
            ({"kode": "salah", "nama": "Nama Valid", "sks": 3}, "kode", "pattern"),
            ({"kode": "IF25-12345", "nama": "AB", "sks": 3}, "nama", "at least 3"),
            ({"kode": "IF25-12345", "nama": "Nama Valid", "sks": 0}, "sks", "greater than or equal to 1"),
            ({"kode": "IF25-12345", "nama": "Nama Valid", "sks": 7}, "sks", "less than or equal to 6"),
        ]

        for body, field, expected_message in cases:
            with self.subTest(field=field, expected_message=expected_message):
                response = self.client.post("/matkul", json=body)
                detail = response.json()["detail"][0]

                self.assertEqual(response.status_code, 422)
                self.assertEqual(detail["loc"], ["body", field])
                self.assertIn(expected_message, detail["msg"])

    def test_put_matkul_tidak_ada_menghasilkan_404(self) -> None:
        response = self.client.put(
            "/matkul/IF00-00000",
            json={"kode": "IF00-00000", "nama": "Mata Kuliah Baru", "sks": 3},
        )

        self.assertEqual(response.status_code, 404)

    def test_put_matkul_memperbarui_data(self) -> None:
        response = self.client.put(
            "/matkul/IF25-22014",
            json={"kode": "IF25-22014", "nama": "Aplikasi Web", "sks": 4},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["nama"], "Aplikasi Web")

    def test_delete_matkul_menghasilkan_204(self) -> None:
        response = self.client.delete("/matkul/IF25-22014")

        self.assertEqual(response.status_code, 204)
        self.assertEqual(self.client.get("/matkul/IF25-22014").status_code, 404)


if __name__ == "__main__":
    unittest.main()
