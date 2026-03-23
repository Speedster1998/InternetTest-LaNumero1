import { useState } from 'react'
import './App.css'

const SEDES_AUTORIZADAS = [
  "B-03", "B-04", "B-05", "B-06", "B-07", "B-08", "B-09", 
  "B-10", "B-11", "B-12", "B-15", "B-16", "B-18", "B-19"
];

function App() {
  // Estados para los datos del usuario
  const [userName, setUserName] = useState(localStorage.getItem('userName') || '');
  const [baseNumber, setBaseNumber] = useState(localStorage.getItem('baseNumber') || '');
  const [isOpen, setIsOpen] = useState(false);
  const [isRegistered, setIsRegistered] = useState(!!localStorage.getItem('userName'));
  const [showModal, setShowModal] = useState(false);

  const [ping, setPing] = useState(null);

  // Estados para los SpeedTest
  const [speed, setSpeed] = useState(null);
  const [loading, setLoading] = useState(false);

  const getStatus = (val) => {
    if (val < 20) return { label: "Baja", class: "status-low" };
    if (val >= 20 && val < 50) return { label: "Moderada", class: "status-mod" };
    if (val >= 50 && val < 100) return { label: "Óptima", class: "status-opt" };
    if (val >= 100) return { label: "Excelente", class: "status-exc" };
    return { label: "", class: "" };
  };

  // Función para validar y entrar al test
  const handleLogin = (e) => {
    e.preventDefault();
    if (userName.trim() && baseNumber.trim()) {
      localStorage.setItem('userName', userName);
      localStorage.setItem('baseNumber', baseNumber);
      setIsRegistered(true);
    } else {
      alert("Por favor, completa ambos campos.");
    }
  };

  const handleLogout = () => {
    setShowModal(true);
  };

  // Función que realmente cierra la sesión
  const confirmLogout = () => {
    localStorage.clear();
    setUserName('');
    setBaseNumber('');
    setIsRegistered(false);
    setSpeed(null);
    setPing(null);
    setShowModal(false); // Cerramos el modal al terminar
  };

  const measurePing = async () => {
    const start = performance.now();
    try {
      // URL de Google para el ping (muy estable)
      await fetch("https://www.google.com/favicon.ico?cache-bust=" + start, { 
        method: 'HEAD', 
        mode: 'no-cors', 
        cache: 'no-cache' 
      });
      const end = performance.now();
      const resultPing = Math.round(end - start);
      setPing(resultPing);
      return resultPing;
    } catch (e) {
      console.error("Error al medir el ping:", e);
      return 0; // Evita que el proceso se detenga
    }
  };

  const enviarReporte = (mbps, nivel, msPing) => {
    const urlScript = "https://script.google.com/macros/s/AKfycbx7B3S7YniC23kE1XadOO8_L00jHs4UBu31iKYxeiRm3nk4SuROwV0yUcarsddvj6cZIQ/exec";
    
    fetch(urlScript, {
      method: "POST",
      mode: "no-cors", // Para evitar bloqueos de CORS de Google
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usuario: userName,
        base: baseNumber,
        velocidad: mbps,
        nivel: nivel,
        ping: msPing,
        fecha: new Date().toLocaleString()
      })
    }).then(() => console.log("Reporte enviado a Google Sheets"));
  };

  const startTest = async () => {
    setLoading(true);
    setSpeed(null); // Limpieza de resultado anterior

    // Usamos una imagen pesada de un CDN confiable para medir el tiempo
    const msPing = await measurePing();

    const testImage = "https://source.unsplash.com/random/4000x4000" + Date.now();
    const startTime = performance.now();
    
    fetch(testImage, { mode: 'no-cors', cache: 'no-store' })
      .then(() => {
        const endTime = performance.now();
        const durationInSeconds = (endTime - startTime) / 1000;
        
        // Estimación: una imagen de ese tamaño en Unsplash suele pesar ~2MB (16 Mbits)
        // Esto es una aproximación para el prototipo
        const estimatedSizeInMbits = 16; 
        const speedMbps = (estimatedSizeInMbits / durationInSeconds).toFixed(2);
        
        // Obtenemos el nivel antes de enviar
        const currentStatus = getStatus(speedMbps);

        setSpeed(speedMbps);
        setLoading(false);

        enviarReporte(speedMbps, currentStatus.label, msPing);
      })
      .catch((err) => {
        console.error("Error en el fetch:", err);
        alert("Error al conectar con el servidor de prueba.");
        setLoading(false);
      });
  };

  const status = getStatus(speed);

  return (
    <div className="container">
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>¿Cerrar Sesión?</h2>
            <p>Se borrarán los datos de esta sesión y volverás al registro.</p>
            <div className="modal-buttons">
              <button onClick={confirmLogout} className="btn-confirm">Sí, salir</button>
              <button onClick={() => setShowModal(false)} className="btn-cancel">Regresar</button>
            </div>
          </div>
        </div>
      )}

      {isRegistered && (
        <button onClick={() => setShowModal(true)} className="logout-button">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="16" 
            height="16" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Cerrar Sesión
        </button>
      )}

      <img src='https://cdn.shopify.com/s/files/1/0383/1984/9609/files/logo-color-lanumero1.png?height=628&pad_color=fff&v=1617828629&width=1200' alt='lanumero1' width="260" />
      
      {!isRegistered ? (
        // PANTALLA N°1: FORMULARIO
        <form onSubmit={handleLogin} className="login-form">
          <h1>Registro del Usuario</h1>
          <p>Ingrese sus datos para iniciar la prueba:</p>
          
          <input 
            type="text" 
            placeholder="Nombres y Apellidos" 
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            required 
          />
          
          <div className="custom-select-wrapper">
            <div 
              className={`select-trigger ${isOpen ? 'active' : ''}`} 
              onClick={() => setIsOpen(!isOpen)}
            >
              <span>{baseNumber || "Selecciona tu Base"}</span>
              <i className="arrow-icon"></i> 
            </div>

            {isOpen && (
              <ul className="select-options-list">
                {SEDES_AUTORIZADAS.map((base) => (
                  <li 
                    key={base} 
                    onClick={() => {
                      setBaseNumber(base);
                      setIsOpen(false);
                    }}
                    className={baseNumber === base ? "selected" : ""}
                  >
                    {base}
                  </li>
                ))}
              </ul>
            )}
          </div>
          
          <button type="submit">Continuar</button>
        </form>
      ):(
        // PANTALLA N°2: TEST DE INTERNET
        <div className="test-screen">
          <h1>Test de Internet</h1>
          <p><strong>Hola {userName}</strong></p>
          <p>Haga click en el botón para verificar tu conexión actual.</p>
          
          <div className="card">
            <button onClick={startTest} disabled={loading}>
              {loading ? "Midiendo..." : "Iniciar Test de Velocidad"}
            </button>
            
            {loading && (
              <div className="spinner-container">
                <div>
                  <div className="loader"></div>
                  <p className="loading-text">Descargando paquetes de prueba...</p>
                </div>
              </div>
            )}
            
            {!loading && speed && (
              <div className="result">
                <div className="metrics-row">
                  <p>Latencia (Ping): <strong>{ping} ms</strong></p>
                </div>

                <div className="gauge-container">
                  <div className="gauge-body">
                    <div 
                      className="gauge-needle" 
                      style={{ transform: `rotate(${Math.min(speed * 0.9, 180) - 90}deg)` }} 
                    ></div>
                    <div className="gauge-center"></div>
                  </div>
                </div>

                <h2 className="speed-value">{speed} Mbps</h2>

                <p className="status-label-static">
                  Conexión: <span className={status.class}><strong>{status.label}</strong></span>
                </p>
              </div>
            )}
            
          </div>
        </div>
      )}
    </div>
  );
}

export default App