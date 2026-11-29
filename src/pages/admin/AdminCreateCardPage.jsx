
import { useNavigate } from "react-router-dom";
import MyAxios from "../../api/MyAxios";
import AdminCardForm from "./AdminCardForm";

function AdminCreateCardPage() {
  const navigate = useNavigate();

  /* =====================================
     Új pakli mentése
     ===================================== */

  async function handleSave(payload) {

    // CSRF-védelem előkészítése

    await MyAxios.get("/sanctum/csrf-cookie", {
      timeout: 15000,
    });

    // Pakli mentése az adatbázisba

    await MyAxios.post("/api/cards", payload, {
      adminRequest: true,
      timeout: 15000,
    });

    // Sikeres mentés után vissza a listára

    navigate("/admin/cards", {
      replace: true,
      state: {
        createdCard: payload.card_id,
      },
    });
  }

  return (
    <section className="admin-create-card-page">

      <header className="admin-page-header">

        <p className="admin-page-eyebrow">
          Gyűjteménykezelés
        </p>

        <h1>Új pakli felvétele</h1>

        <p>
          Add meg a gyűjtemény új kártyapaklijának adatait.
        </p>

      </header>

      <AdminCardForm
        onSave={handleSave}
        onCancel={() => navigate("/admin/cards")}
        submitLabel="Pakli mentése"
      />

    </section>
  );
}

export default AdminCreateCardPage;
