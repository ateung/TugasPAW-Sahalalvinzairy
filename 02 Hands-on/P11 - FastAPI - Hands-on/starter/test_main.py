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


if __name__ == "__main__":
    unittest.main()
