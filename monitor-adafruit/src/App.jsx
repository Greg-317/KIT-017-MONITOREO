
import { useState, useEffect } from "react";

function App() {

  // =====================================
  // CONFIGURACIÓN ADAFRUIT IO
  // =====================================

  const USERNAME = "Greg_317";

  // Coloca aquí tu API KEY nueva
  const API_KEY = "aio_hyQc368LTxrVsRCc6xbPNRCiwExJ";

  const FEED_TEMP = "kit-017-temperatura";
  const FEED_HUM = "kit-017-humedad";

  const BASE_URL = "https://io.adafruit.com/api/v2/";

  // =====================================
  // ESTADOS
  // =====================================

  const [temperatura, setTemperatura] = useState("--");
  const [humedad, setHumedad] = useState("--");

  const [fecha, setFecha] = useState("--");

  const [estado, setEstado] = useState("Conectando...");
  const [conectado, setConectado] = useState(false);

  const [error, setError] = useState("");

  const [cargando, setCargando] = useState(true);

  // =====================================
  // CONSULTAR ADAFRUIT IO
  // =====================================

  async function obtenerDato(feed) {

    const url =
      BASE_URL +
      encodeURIComponent(USERNAME) +
      "/feeds/" +
      encodeURIComponent(feed) +
      "/data/last";

    const respuesta = await fetch(url, {

      method: "GET",

      headers: {
        "X-AIO-Key": API_KEY.trim(),
        "Accept": "application/json"
      },

      cache: "no-store"

    });

    const texto = await respuesta.text();

    let dato;

    try {
      dato = JSON.parse(texto);
    } catch {
      throw new Error("Respuesta inválida de Adafruit IO");
    }

    if (!respuesta.ok) {

      throw new Error(
        "HTTP " + respuesta.status +
        ": " + (dato.error || dato.error_message || texto)
      );

    }

    const valor = Number(dato.value);

    if (!Number.isFinite(valor)) {
      throw new Error("Valor inválido en el feed " + feed);
    }

    return {
      value: valor,
      fecha: dato.created_at
    };

  }

  // =====================================
  // ACTUALIZAR SENSORES
  // =====================================

  async function actualizarDatos() {

    try {

      setEstado("Consultando Adafruit IO...");

      const [temp, hum] = await Promise.all([

        obtenerDato(FEED_TEMP),

        obtenerDato(FEED_HUM)

      ]);

      // Actualizar temperatura

      setTemperatura(temp.value.toFixed(1));

      // Actualizar humedad

      setHumedad(hum.value.toFixed(1));

      // Obtener fecha más reciente

      const fechaTemp = new Date(temp.fecha).getTime();
      const fechaHum = new Date(hum.fecha).getTime();

      const ultimaFecha = new Date(
        Math.max(fechaTemp, fechaHum)
      );

      setFecha(
        ultimaFecha.toLocaleString("es-EC")
      );

      // Conexión correcta

      setEstado("CONECTADO A ADAFRUIT IO");

      setConectado(true);

      setError("");

    } catch (err) {

      setEstado("ERROR DE CONEXIÓN");

      setConectado(false);

      setError(err.message);

      console.error("Error Adafruit IO:", err);

    } finally {

      setCargando(false);

    }

  }

  // =====================================
  // ACTUALIZACIÓN AUTOMÁTICA
  // =====================================

  useEffect(() => {

    actualizarDatos();

    const intervalo = setInterval(() => {
      actualizarDatos();
    }, 5000);

    return () => clearInterval(intervalo);

  }, []);

  // =====================================
  // DISEÑO DE LA INTERFAZ
  // =====================================

  return (

    <div className="app">

      <style>{`

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: Arial, sans-serif;
          background: #0f172a;
          color: white;
          min-height: 100vh;
        }

        .app {
          min-height: 100vh;
          background: #0f172a;
        }

        header {
          background: #1e293b;
          padding: 30px 15px;
          text-align: center;
          border-bottom: 2px solid #334155;
        }

        header h1 {
          color: #38bdf8;
          font-size: 28px;
        }

        header p {
          color: #94a3b8;
          margin-top: 10px;
        }

        .container {
          max-width: 1000px;
          margin: auto;
          padding: 30px 15px;
        }

        .status-box {
          background: #1e293b;
          padding: 20px;
          border-radius: 12px;
          margin-bottom: 25px;
          text-align: center;
          border: 1px solid #334155;
        }

        .status {
          font-weight: bold;
          margin-top: 10px;
        }

        .online {
          color: #4ade80;
        }

        .offline {
          color: #f87171;
        }

        .cards {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
        }

        .card {
          background: #1e293b;
          border-radius: 18px;
          padding: 35px 20px;
          text-align: center;
          border: 1px solid #334155;
          box-shadow: 0 8px 25px #0004;
          transition: transform 0.3s;
        }

        .card:hover {
          transform: translateY(-5px);
        }

        .icon {
          font-size: 55px;
          margin-bottom: 15px;
        }

        .card h2 {
          color: #cbd5e1;
          font-size: 21px;
        }

        .value {
          font-size: 52px;
          font-weight: bold;
          margin: 25px 0;
        }

        .temp {
          color: #fb923c;
        }

        .hum {
          color: #38bdf8;
        }

        .description {
          color: #94a3b8;
          font-size: 14px;
        }

        .info {
          background: #1e293b;
          padding: 25px;
          border-radius: 15px;
          margin-top: 25px;
          border: 1px solid #334155;
        }

        .info h3 {
          color: #38bdf8;
          margin-bottom: 20px;
        }

        .info p {
          color: #cbd5e1;
          margin: 13px 0;
          font-size: 15px;
        }

        .error {
          background: #450a0a;
          color: #fca5a5;
          padding: 15px;
          border-radius: 10px;
          margin-top: 20px;
          overflow-wrap: anywhere;
        }

        .refresh {
          display: block;
          margin: 25px auto 0;
          padding: 13px 25px;
          background: #0284c7;
          color: white;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          font-size: 15px;
          font-weight: bold;
        }

        .refresh:hover {
          background: #0369a1;
        }

        footer {
          text-align: center;
          color: #64748b;
          padding: 30px 15px;
          font-size: 13px;
        }

        @media(max-width: 500px) {

          header h1 {
            font-size: 22px;
          }

          .value {
            font-size: 43px;
          }

        }

      `}</style>

      {/* ENCABEZADO */}

      <header>

        <h1>MONITOR AMBIENTAL KIT-017</h1>

        <p>
          Sistema de monitoreo mediante ESP32 y Adafruit IO
        </p>

      </header>

      <main className="container">

        {/* ESTADO DE CONEXIÓN */}

        <div className="status-box">

          <p>Estado de conexión</p>

          <p className={
            conectado ? "status online" : "status offline"
          }>

            ● {estado}

          </p>

        </div>

        {/* TARJETAS DE SENSORES */}

        <div className="cards">

          {/* TEMPERATURA */}

          <div className="card">

            <div className="icon">🌡️</div>

            <h2>TEMPERATURA</h2>

            <div className="value temp">

              {temperatura} °C

            </div>

            <p className="description">
              Temperatura ambiental
            </p>

          </div>

          {/* HUMEDAD */}

          <div className="card">

            <div className="icon">💧</div>

            <h2>HUMEDAD</h2>

            <div className="value hum">

              {humedad} %

            </div>

            <p className="description">
              Humedad relativa ambiental
            </p>

          </div>

        </div>

        {/* INFORMACIÓN DEL SISTEMA */}

        <div className="info">

          <h3>Información del sistema</h3>

          <p>
            <strong>Dispositivo:</strong> KIT-017
          </p>

          <p>
            <strong>Sensor:</strong> DHT22
          </p>

          <p>
            <strong>Plataforma:</strong> Adafruit IO
          </p>

          <p>
            <strong>Usuario:</strong> Greg_317
          </p>

          <p>
            <strong>Última actualización:</strong> {fecha}
          </p>

          <p>
            <strong>Actualización automática:</strong> Cada 5 segundos
          </p>

          <p>
            <strong>Estado:</strong> {conectado ? "Operativo" : "Desconectado"}
          </p>

        </div>

        {/* ERROR */}

        {error && (

          <div className="error">

            <strong>Error:</strong> {error}

          </div>

        )}

        {/* BOTÓN ACTUALIZAR */}

        <button
          className="refresh"
          onClick={actualizarDatos}
          disabled={cargando}
        >

          {cargando ? "Cargando..." : "Actualizar datos"}

        </button>

      </main>

      {/* PIE DE PÁGINA */}

      <footer>

        Sistema de monitoreo ambiental KIT-017

        <br /><br />

        ESP32 | DHT22 | Adafruit IO | Internet de las cosas (IoT)

      </footer>

    </div>

  );

}

export default App;
