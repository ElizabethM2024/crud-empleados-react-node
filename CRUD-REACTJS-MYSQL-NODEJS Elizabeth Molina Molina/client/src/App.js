import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:3001";

function App() {
  // Form fields
  const [nombre, setNombre] = useState("");
  const [edad, setEdad] = useState(0);
  const [pais, setPais] = useState("");
  const [cargo, setCargo] = useState("");
  const [anios, setAnios] = useState(0);

  // Employees list
  const [registros, setRegistros] = useState([]);

  // Editing state (index in array)
  const [editIndex, setEditIndex] = useState(null);

  // UI feedback
  const [toast, setToast] = useState({ show: false, type: "ok", text: "" });

  const showToast = (type, text) => {
    setToast({ show: true, type, text });
    window.clearTimeout(window.__toastTimer);
    window.__toastTimer = window.setTimeout(() => {
      setToast({ show: false, type: "ok", text: "" });
    }, 2500);
  };

  const limpiarFormulario = () => {
    setNombre("");
    setEdad(0);
    setPais("");
    setCargo("");
    setAnios(0);
    setEditIndex(null);
  };

  const cargarEmpleados = async () => {
    try {
      const response = await fetch(`${API_URL}/empleados`);
      const data = await response.json();
      setRegistros(Array.isArray(data) ? data : []);
    } catch (error) {
      showToast("error", "Error al cargar los empleados");
    }
  };

  useEffect(() => {
    cargarEmpleados();
  }, []);

  const registrarDatos = async (e) => {
    e.preventDefault();

    const payload = {
      nombre,
      edad: Number(edad),
      pais,
      cargo,
      anios: Number(anios),
    };

    // EDIT MODE
    if (editIndex !== null) {
      const empleado = registros[editIndex];
      if (!empleado?.id) {
        showToast("error", "No se encontró el ID del empleado para editar");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/empleados/${empleado.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const data = await response.json().catch(() => ({}));

        if (response.ok) {
          showToast("ok", `Empleado actualizado ✅ (ID: ${empleado.id})`);
          await cargarEmpleados();
          limpiarFormulario();
        } else {
          showToast("error", data?.error || "Error al actualizar el empleado");
        }
      } catch (error) {
        showToast("error", "Error de conexión al actualizar");
      }

      return;
    }

    // CREATE MODE
    try {
      const response = await fetch(`${API_URL}/empleados`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        showToast("ok", "Empleado registrado ✅");
        await cargarEmpleados();
        limpiarFormulario();
      } else {
        showToast("error", data?.error || "Error al guardar el empleado");
      }
    } catch (error) {
      showToast("error", "Error de conexión al registrar");
    }
  };

  const eliminarRegistro = async (idx) => {
    const empleado = registros[idx];
    if (!empleado?.id) {
      showToast("error", "No se encontró el ID del empleado para eliminar");
      return;
    }

    const ok = window.confirm(`¿Eliminar el empleado (ID: ${empleado.id})?`);
    if (!ok) return;

    try {
      const response = await fetch(`${API_URL}/empleados/${empleado.id}`, {
        method: "DELETE",
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        showToast("ok", `Empleado eliminado ✅ (ID: ${empleado.id})`);
        await cargarEmpleados();
        if (editIndex === idx) limpiarFormulario();
      } else {
        showToast("error", data?.error || "Error al eliminar el empleado");
      }
    } catch (error) {
      showToast("error", "Error de conexión al eliminar");
    }
  };

  const editarRegistro = (idx) => {
    const reg = registros[idx];
    setNombre(reg.nombre ?? "");
    setEdad(reg.edad ?? 0);
    setPais(reg.pais ?? "");
    setCargo(reg.cargo ?? "");
    setAnios(reg.anios ?? 0);
    setEditIndex(idx);
    showToast("ok", `Modo edición activado ✏️ (ID: ${reg.id})`);
  };

  const empleadoEditando = editIndex !== null ? registros[editIndex] : null;
  const editId = empleadoEditando?.id ?? null;

  return (
    <div className="appShell">
      <div className="bgGlow" />

      <div className="card">
        <div className="header">
          <h1 className="title">CRUD Empleados</h1>

          {editId && (
            <div className="pill">
              Editando ID: <strong>{editId}</strong>
            </div>
          )}
        </div>

        {toast.show && (
          <div className={`toast ${toast.type === "error" ? "toastError" : "toastOk"}`}>
            <span className="toastDot" />
            <span>{toast.text}</span>
          </div>
        )}

        <form className=" " onSubmit={registrarDatos}>
          <label className="field">
            <span className="label">Nombre</span>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Alberto Tarazona"
              required
            />
          </label>

          <label className="field">
            <span className="label">Edad</span>
            <input
              type="number"
              value={edad}
              onChange={(e) => setEdad(Number(e.target.value))}
              min="0"
              placeholder="0"
              required
            />
          </label>

          <label className="field">
            <span className="label">País</span>
            <input
              type="text"
              value={pais}
              onChange={(e) => setPais(e.target.value)}
              placeholder="Ej: Colombia"
              required
            />
          </label>

          <label className="field">
            <span className="label">Cargo</span>
            <input
              type="text"
              value={cargo}
              onChange={(e) => setCargo(e.target.value)}
              placeholder="Ej: Contador"
              required
            />
          </label>

          <label className="field fieldWide">
            <span className="label">Años de experiencia</span>
            <input
              type="number"
              value={anios}
              onChange={(e) => setAnios(Number(e.target.value))}
              min="0"
              placeholder="0"
              required
            />
          </label>

          <div className="actions">
            <button className="btnPrimary" type="submit">
              {editIndex !== null ? "Actualizar" : "Registrar"}
            </button>

            {editIndex !== null && (
              <button className="btnGhost" type="button" onClick={limpiarFormulario}>
                Cancelar
              </button>
            )}
          </div>
        </form>

        <div className="divider" />

        <div className="tableWrap">
          <h2 className="subtitle">Listado</h2>

          <div className="tableCard">
            <table className="tabla-registros">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Edad</th>
                  <th>País</th>
                  <th>Cargo</th>
                  <th>Años</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {registros.map((reg, idx) => (
                  <tr key={reg.id ?? idx}>
                    <td className="mono">{reg.id}</td>
                    <td>{reg.nombre}</td>
                    <td>{reg.edad}</td>
                    <td>{reg.pais}</td>
                    <td>{reg.cargo}</td>
                    <td>{reg.anios}</td>
                    <td className="rowActions">
                      <button className="btnSmall" onClick={() => editarRegistro(idx)}>
                        Editar
                      </button>
                      <button className="btnSmallDanger" onClick={() => eliminarRegistro(idx)}>
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}

                {registros.length === 0 && (
                  <tr>
                    <td colSpan="7" className="empty">
                      No hay empleados aún. Registra uno arriba 👆
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>          
        </div>
      </div>
    </div>
  );
}

export default App;
