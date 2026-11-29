
import { useEffect, useRef, useState } from "react";
import MyAxios from "../../api/MyAxios";

import "./AdminCardImages.css";

const MAX_FILE_SIZE = 8 * 1024 * 1024;

const API_URL = (
  import.meta.env.VITE_API_URL ||
  MyAxios.defaults.baseURL ||
  "http://localhost:8000"
).replace(/\/+$/, "");

/* =========================================
   Kép elérési útja
   ========================================= */

function getImageUrl(path) {
  const filename = String(path ?? "").trim();

  if (
    !filename ||
    filename.toLowerCase() === "card.jpg" ||
    /[\\:]/.test(filename)
  ) {
    return null;
  }

  const parts = filename.split("/");

  if (
    parts.some((part) =>
      ["", ".", ".."].includes(part)
    )
  ) {
    return null;
  }

  return `${API_URL}/img/${
    parts.map(encodeURIComponent).join("/")
  }`;
}

/* =========================================
   Meglévő fényképek összegyűjtése
   ========================================= */

function getPhotos(card) {
  const photos = new Map();

  const cover = String(
    card.cover_image ?? ""
  ).trim();

  if (getImageUrl(cover)) {
    photos.set(cover, {
      path: cover,
      isCover: true,
    });
  }

  for (const image of card.images ?? []) {
    const path = String(
      image.image_path ?? ""
    ).trim();

    if (!getImageUrl(path)) continue;

    if (!photos.has(path)) {
      photos.set(path, {
        path,
        isCover: path === cover,
      });
    }
  }

  return Array.from(photos.values());
}

/* =========================================
   Fénykép megjelenítése
   ========================================= */


function PhotoThumbnail({
  photo,
  index,
  onRemove,
  onSetCover,
  busy,
  removing,
  settingCover,
}) {
  const [failed, setFailed] = useState(false);

  return (
    <article
      className={`admin-photo-item ${
        photo.isCover ? "is-cover" : ""
      }`}
    >

      <label className="admin-photo-choice">

        <input
          type="radio"
          name="admin-cover-photo"
          className="admin-photo-radio"
          checked={photo.isCover}
          onChange={() => onSetCover(photo)}
          disabled={busy || failed}
          aria-label={`${index + 1}. fénykép kiválasztása borítóként`}
        />

        <div className="admin-photo-frame">

          {failed ? (
            <span>Nem elérhető</span>
          ) : (
            <img
              src={getImageUrl(photo.path)}
              alt={`A pakli ${index + 1}. fényképe`}
              loading="lazy"
              onError={() => setFailed(true)}
            />
          )}

        </div>

        <div className="admin-photo-label">

          {photo.isCover ? (
            <span className="admin-photo-cover">
              ★ Borítókép
            </span>
          ) : (
            <span>
              {settingCover
                ? "Beállítás..."
                : `${index + 1}. fénykép`}
            </span>
          )}

        </div>

      </label>

      <button
        type="button"
        className="admin-photo-delete"
        onClick={() => onRemove(photo)}
        disabled={busy}
      >
        {removing ? "Törlés..." : "Törlés"}
      </button>

    </article>
  );
}


/* =========================================
   Fényképkezelő komponens
   ========================================= */

function AdminCardImages({
  card,
  onUploaded,
  onRemoved,
  onCoverChanged,
}) {
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deletingPath, setDeletingPath] = useState(null);
  const [removeStatus, setRemoveStatus] = useState(null);
  const [settingCoverPath, setSettingCoverPath] = useState(null);

  const busy =
    uploading ||
    deletingPath !== null ||
    settingCoverPath !== null;
  const photos = getPhotos(card);

  /* =====================================
     Előnézet létrehozása
     ===================================== */

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(file);

    setPreviewUrl(url);

    return () => URL.revokeObjectURL(url);

  }, [file]);

  /* =====================================
     Fájl kiválasztása
     ===================================== */

  function handleFileChange(event) {
    const selected = event.target.files?.[0];

    setError("");
    setSuccess("");
    setFile(null);

    if (!selected) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (
      !/\.(jpe?g|png|webp)$/i.test(selected.name) ||
      (selected.type &&
        !allowedTypes.includes(selected.type))
    ) {
      setError(
        "Csak JPG, PNG és WEBP képek tölthetők fel."
      );

      event.target.value = "";
      return;
    }

    if (selected.size > MAX_FILE_SIZE) {
      setError(
        "A fénykép mérete legfeljebb 8 MB lehet."
      );

      event.target.value = "";
      return;
    }

    setFile(selected);
  }

  /* Kiválasztott fájl eltávolítása */

  function clearSelection() {
    setFile(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  /* =====================================
     Fénykép feltöltése
     ===================================== */

  async function handleUpload(event) {
    event.preventDefault();

   if (!file || busy) return;

    setUploading(true);
    setError("");
    setSuccess("");

    const formData = new FormData();

    formData.append("image", file);

    try {
      await MyAxios.get("/sanctum/csrf-cookie", {
        timeout: 15000,
      });

      const { data } = await MyAxios.post(
        `/api/cards/${
          encodeURIComponent(card.card_id)
        }/images`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          adminRequest: true,
          timeout: 60000,
        }
      );

      if (
        !data?.image?.id ||
        !data.image.image_path
      ) {
        throw new Error("Érvénytelen API-válasz.");
      }

      onUploaded(data);

      clearSelection();

      setSuccess(
        "A fénykép sikeresen feltöltve."
      );

    } catch (error) {

      switch (error.response?.status) {

        case 401:
          setError(
            "A munkameneted lejárt. Jelentkezz be újra."
          );
          break;

        case 403:
          setError(
            "Nincs jogosultságod a feltöltéshez."
          );
          break;

        case 413:
          setError(
            "A fájl meghaladja a szerver feltöltési korlátját."
          );
          break;

        case 419:
          setError(
            "A munkamenet ellenőrzése sikertelen."
          );
          break;

        case 422:
          setError(
            error.response.data?.errors?.image?.[0] ||
            "A kiválasztott fénykép nem megfelelő."
          );
          break;

        default:
          setError(
            "A feltöltés eredménye nem ellenőrizhető. Újabb próbálkozás előtt ellenőrizd a fényképeket."
          );
      }

    } finally {
      setUploading(false);
    }
  }

/* =====================================
   Fénykép eltávolítása
   ===================================== */

async function handleRemove(photo) {
  if (busy) return;

  const message = photo.isCover
    ? "Biztosan törölni szeretnéd a borítóképet? Ha marad másik fénykép, automatikusan az lesz az új borító."
    : "Biztosan törölni szeretnéd ezt a fényképet?";

  if (!window.confirm(message)) {
    return;
  }

  setDeletingPath(photo.path);
  setRemoveStatus(null);

  try {

    await MyAxios.get("/sanctum/csrf-cookie", {
      timeout: 15000,
    });

    const { data } = await MyAxios.delete(
      `/api/cards/${
        encodeURIComponent(card.card_id)
      }/images`,
      {
        data: {
          image_path: photo.path,
        },
        adminRequest: true,
        timeout: 15000,
      }
    );

    if (
      !Array.isArray(data?.images) ||
      !Object.hasOwn(data, "cover_image")
    ) {
      throw new Error("Érvénytelen API-válasz.");
    }

    // Galéria frissítése

    onRemoved(data);

    setRemoveStatus({
      type: data.warning ? "warning" : "success",
      text: data.warning
        ? `A fénykép eltávolítva. ${data.warning}`
        : "A fénykép sikeresen eltávolítva.",
    });

  } catch (error) {

    let message;

    switch (error.response?.status) {

      case 401:
        message =
          "A munkameneted lejárt. Jelentkezz be újra.";
        break;

      case 403:
        message =
          "Nincs jogosultságod a fénykép törléséhez.";
        break;

      case 404:
        message =
          "A fénykép már nem található. Frissítsd az oldalt.";
        break;

      case 419:
        message =
          "A munkamenet ellenőrzése sikertelen.";
        break;

      default:
        message =
          "A törlés eredménye nem ellenőrizhető. Újabb próbálkozás előtt ellenőrizd a fényképeket.";

    }

    setRemoveStatus({
      type: "danger",
      text: message,
    });

  } finally {
    setDeletingPath(null);
  }
}

  /* =====================================
     Borítókép beállítása
     ===================================== */

  async function handleSetCover(photo) {
    if (busy || photo.isCover) return;

    if (typeof onCoverChanged !== "function") {
      setRemoveStatus({
        type: "danger",
        text: "Hiányzik az onCoverChanged visszahívás az AdminEditCardPage komponensből.",
      });
      return;
    }

    setSettingCoverPath(photo.path);
    setRemoveStatus(null);
    setSuccess("");

    try {
      await MyAxios.get("/sanctum/csrf-cookie", {
        timeout: 15000,
      });

      const { data } = await MyAxios.patch(
        `/api/cards/${encodeURIComponent(card.card_id)}/images/cover`,
        { image_path: photo.path },
        {
          adminRequest: true,
          timeout: 15000,
        }
      );

      if (
        !Array.isArray(data?.images) ||
        data.cover_image !== photo.path
      ) {
        throw new Error("Érvénytelen borítókép-válasz.");
      }

      onCoverChanged(data);

      setRemoveStatus({
        type: "success",
        text: "A borítókép sikeresen beállítva.",
      });
    } catch (error) {
      let message;

      switch (error.response?.status) {
        case 401:
          message = "A munkameneted lejárt. Jelentkezz be újra.";
          break;
        case 403:
          message = "Nincs jogosultságod a borítókép módosításához.";
          break;
        case 404:
          message = "A fénykép vagy a borítóváltó végpont nem található.";
          break;
        case 419:
          message = "A munkamenet ellenőrzése sikertelen.";
          break;
        case 422:
          message =
            error.response.data?.errors?.image_path?.[0] ||
            error.response.data?.message ||
            "A fénykép nem állítható be borítóként.";
          break;
        default:
          message = "A borítóváltás eredménye nem ellenőrizhető. Frissítsd az oldalt.";
      }

      setRemoveStatus({
        type: "danger",
        text: message,
      });
    } finally {
      setSettingCoverPath(null);
    }
  }

  /* =====================================
     Megjelenítés
     ===================================== */

  return (
    <section className="admin-card-images">

      <h2>Fényképek kezelése</h2>

      <p className="admin-photo-description">
        A kártyapaklihoz tartozó fényképek feltöltése
        és megtekintése.
      </p>

      <form
        className="admin-photo-upload"
        onSubmit={handleUpload}
      >

        <h3>Új fénykép hozzáadása</h3>

        <p>JPG, PNG, WEBP – maximum 8 MB.</p>

        <label htmlFor="admin-photo-input">
          Fénykép kiválasztása
        </label>

        <input
          ref={inputRef}
          id="admin-photo-input"
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          onChange={handleFileChange}
          disabled={busy}
        />

        {file && previewUrl && (

          <div className="admin-photo-preview">

            <img
              src={previewUrl}
              alt="A kiválasztott fénykép előnézete"
            />

            <p>{file.name}</p>

            <button
              type="button"
              className="admin-form-cancel"
              onClick={clearSelection}
              disabled={busy}
            >
              Kiválasztás törlése
            </button>

          </div>

        )}

        {error && (
          <div className="admin-form-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success" role="status">
            {success}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-collection admin-photo-upload-button"
          disabled={!file || busy}
        >

          {uploading && (
            <span
              className="spinner-border spinner-border-sm"
              aria-hidden="true"
            />
          )}

          {uploading
            ? "Feltöltés folyamatban..."
            : "Fénykép feltöltése"}

        </button>

      </form>

      <h3 className="admin-photo-gallery-title">
        Meglévő fényképek ({photos.length})
      </h3>

      {photos.length > 0 && (
        <p className="admin-photo-selection-help">
          Kattints a borítóképként használni kívánt fényképre.
          A képmódosítások azonnal mentődnek.
        </p>
      )}
      {removeStatus && (
  <div
    className={`alert alert-${removeStatus.type}`}
    role={
      removeStatus.type === "success"
        ? "status"
        : "alert"
    }
  >
    {removeStatus.text}
  </div>
)}

      {photos.length === 0 ? (

        <div className="admin-photo-empty">

          <span aria-hidden="true">♠</span>

          <p>Ehhez a paklihoz még nincs fénykép.</p>

        </div>

      ) : (

        <div className="admin-photo-grid">

          {photos.map((photo, index) => (
            <PhotoThumbnail
              key={photo.path}
              photo={photo}
              index={index}
              onRemove={handleRemove}
              onSetCover={handleSetCover}
              busy={busy}
              removing={deletingPath === photo.path}
              settingCover={settingCoverPath === photo.path}
            />
          ))}

        </div>

      )}

    </section>
  );
}

export default AdminCardImages;
