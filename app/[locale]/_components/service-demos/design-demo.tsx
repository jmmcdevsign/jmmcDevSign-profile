"use client";

import { useId, useRef, useState, type CSSProperties } from "react";
import type { Locale } from "@/app/lib/i18n";
import styles from "@/app/[locale]/_components/service-demos/design-demo.module.css";

const accents = [
  { es: "Naranja", en: "Orange", light: "#B3350C", dark: "#FF8D55" },
  { es: "Azul", en: "Blue", light: "#2450C7", dark: "#96B9FF" },
  { es: "Verde", en: "Green", light: "#006658", dark: "#6EE0BD" },
  { es: "Frambuesa", en: "Raspberry", light: "#A51C53", dark: "#FF93C1" },
] as const;
const fonts = ["var(--sys-font-body)", "Georgia, serif", "var(--sys-font-mono)"];
const hours = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
const unavailable = ["12:00", "15:00", "16:00"];

type ChoicesProps = {
  label: string;
  options: string[];
  value: number;
  onSelect: (index: number) => void;
};

function Choices({ label, options, value, onSelect }: ChoicesProps) {
  return (
    <div role="group" aria-label={label} className={styles.choices}>
      {options.map((option, index) => (
        <button type="button" key={option} aria-pressed={index === value} onClick={() => onSelect(index)}>
          {option}
        </button>
      ))}
    </div>
  );
}

function StudioCard({ locale }: { locale: Locale }) {
  return (
    <div className={styles.studio}>
      <svg aria-hidden="true" viewBox="0 0 160 160" fill="none" stroke="currentColor">
        {Array.from({ length: 16 }, (_, index) => (
          <ellipse key={index} cx="80" cy="80" rx="38" ry="76" transform={`rotate(${index * 11.25} 80 80)`} />
        ))}
      </svg>
      <span>Madrid · 01</span>
      <strong>{locale === "es" ? "Estudio Norte" : "North Studio"}</strong>
      <span>{locale === "es" ? "18 de junio · 60 €/h" : "18 June · €60/h"}</span>
    </div>
  );
}

function BookingPreview({ locale, screen }: { locale: Locale; screen: boolean }) {
  const es = locale === "es";
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const hintId = useId();
  const [time, setTime] = useState("10:00");
  const [session, setSession] = useState(es ? "Retrato" : "Portrait");
  const [project, setProject] = useState(es ? "Catálogo de verano" : "Summer catalogue");
  const [state, setState] = useState("default");
  const [booked, setBooked] = useState(false);
  const invalid = state === "error" || !project.trim();
  const loading = state === "loading";
  const disabled = state === "disabled" || loading;

  return (
    <div className={styles.preview}>
      {!screen && (
        <div className={styles.row}>
          <h2>{es ? "Biblioteca" : "Library"}</h2>
          <label>
            {es ? "Estado" : "State"}
            <select value={state} onChange={(event) => setState(event.target.value)}>
              <option value="default">{es ? "Normal" : "Default"}</option>
              <option value="focus">{es ? "Foco" : "Focus"}</option>
              <option value="loading">{es ? "Cargando" : "Loading"}</option>
              <option value="error">Error</option>
              <option value="disabled">{es ? "Deshabilitado" : "Disabled"}</option>
            </select>
          </label>
        </div>
      )}
      <div className={styles.grid}>
        <div className={styles.stack}>
          {!screen && <h3>{es ? "Tarjeta y tabla" : "Card and table"}</h3>}
          <StudioCard locale={locale} />
          <table>
            <caption className="sr-only">{es ? "Resumen de la sesión" : "Session summary"}</caption>
            <tbody>
              <tr><th scope="row">{es ? "Sesión" : "Session"}</th><td>{session}</td></tr>
              <tr><th scope="row">{es ? "Inicio" : "Start"}</th><td>{time}</td></tr>
              <tr><th scope="row">Total</th><td>{es ? "60 €" : "€60"}</td></tr>
            </tbody>
          </table>
          {!screen && (
            <p>{es ? "Usa la tarjeta para destacar el estudio y la tabla para comparar valores. Conserva los encabezados de fila para lectores de pantalla." : "Use the card to highlight the studio and the table to compare values. Keep row headers for screen readers."}</p>
          )}
        </div>

        <div className={styles.stack}>
          {screen ? <h2>{es ? "Reserva tu sesión" : "Book your session"}</h2> : <h3>{es ? "Formulario y botones" : "Form and buttons"}</h3>}
          <label>
            {es ? "Proyecto ficticio" : "Sample project"}
            <input
              value={project}
              maxLength={50}
              aria-invalid={invalid}
              aria-describedby={invalid ? hintId : undefined}
              disabled={disabled}
              className={state === "focus" ? styles.focus : undefined}
              onChange={(event) => {
                setProject(event.target.value);
                setState("default");
                setBooked(false);
              }}
            />
          </label>
          {invalid && <p id={hintId} role="alert">{es ? "Escribe un nombre de proyecto válido." : "Enter a valid project name."}</p>}
          <label>
            {es ? "Tipo de sesión" : "Session type"}
            <select disabled={disabled} value={session} onChange={(event) => {
              setSession(event.target.value);
              setBooked(false);
            }}>
              <option>{es ? "Retrato" : "Portrait"}</option>
              <option>{es ? "Producto" : "Product"}</option>
              <option>{es ? "Moda" : "Fashion"}</option>
            </select>
          </label>
          {screen ? (
            <fieldset>
              <legend>{es ? "Hora de inicio · 1 h" : "Start time · 1 hr"}</legend>
              <div className={styles.slots}>
                {hours.map((hour) => (
                  <button type="button" key={hour} disabled={unavailable.includes(hour)} aria-pressed={hour === time} onClick={() => {
                    setTime(hour);
                    setBooked(false);
                  }}>
                    {hour}
                  </button>
                ))}
              </div>
            </fieldset>
          ) : (
            <p>{es ? "Asocia cada etiqueta a su campo. Prueba el foco con Tab y usa un solo botón principal para abrir el resumen. Esc cierra el diálogo." : "Pair labels with inputs. Test focus with Tab and use one primary button to open the summary. Esc closes the dialog."}</p>
          )}
          <div className={styles.actions}>
            <button type="button" className={styles.primary} aria-haspopup="dialog" disabled={disabled || invalid}
              onClick={() => dialog.current?.showModal()}>
              {loading ? (es ? "Cargando…" : "Loading…") : screen ? (es ? "Revisar reserva" : "Review booking") : (es ? "Continuar" : "Continue")}
            </button>
            {!screen && (
              <button type="button" disabled={disabled} onClick={() => {
                setProject("");
                setBooked(false);
              }}>{es ? "Limpiar" : "Clear"}</button>
            )}
          </div>
          {booked && <p role="status">{es ? "Reserva simulada confirmada" : "Simulated booking confirmed"} · {time}</p>}
        </div>
      </div>
      <dialog ref={dialog} aria-labelledby={titleId}>
        <div className={styles.stack}>
          <h2 id={titleId}>{es ? "Resumen de reserva" : "Booking summary"}</h2>
          <p>{project} · {session}</p>
          <p>{es ? "18 de junio" : "18 June"} · {time} · {es ? "60 €" : "€60"}</p>
          <div className={styles.actions}>
            <button type="button" onClick={() => dialog.current?.close()}>{es ? "Cerrar" : "Close"}</button>
            <button type="button" className={styles.primary} onClick={() => {
              dialog.current?.close();
              setBooked(true);
            }}>{es ? "Confirmar" : "Confirm"}</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

export default function DesignDemo({ locale }: { locale: Locale }) {
  const es = locale === "es";
  const [theme, setTheme] = useState(0);
  const [accent, setAccent] = useState(0);
  const [font, setFont] = useState(0);
  const [spacing, setSpacing] = useState(1);
  const [radius, setRadius] = useState(0);
  const [view, setView] = useState(0);
  const mode = theme === 0 ? "light" : "dark";
  const color = accents[accent][mode];
  const variables = {
    "--ink": color,
    "--font": fonts[font],
    "--pad": [8, 16, 24][spacing] + "px",
    "--round": [0, 8, 16][radius] + "px",
  } as CSSProperties;

  return (
    <div className={styles.workspace}>
      <section className={styles.controls}>
        <h2>{es ? "Tokens de diseño" : "Design tokens"}</h2>
        <div>
          <p>{es ? "Color de marca" : "Brand colour"} <code>{color}</code></p>
          <div className={styles.palette}>
            {accents.map((swatch, index) => (
              <button type="button" key={swatch.en} style={{ backgroundColor: swatch[mode], color: theme ? "#101010" : "#FFF" }}
                aria-label={swatch[locale]} title={swatch[locale]} aria-pressed={index === accent} onClick={() => setAccent(index)}>
                <span aria-hidden="true">{index === accent ? "✓" : null}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <p>{es ? "Tema" : "Theme"}</p>
          <Choices label={es ? "Tema de la demo" : "Demo theme"} options={es ? ["Claro", "Oscuro"] : ["Light", "Dark"]} value={theme} onSelect={setTheme} />
        </div>
        <div>
          <p>{es ? "Tipografía" : "Typeface"}</p>
          <Choices label={es ? "Tipografía" : "Typeface"} options={["Sans", "Serif", "Mono"]} value={font} onSelect={setFont} />
        </div>
        <div>
          <p>{es ? "Espaciado" : "Spacing"}</p>
          <Choices label={es ? "Espaciado" : "Spacing"} options={["8 px", "16 px", "24 px"]} value={spacing} onSelect={setSpacing} />
        </div>
        <div>
          <p>{es ? "Radio" : "Radius"}</p>
          <Choices label={es ? "Radio" : "Radius"} options={["0 px", "8 px", "16 px"]} value={radius} onSelect={setRadius} />
        </div>
      </section>
      <section className={styles.canvas}>
        <Choices label={es ? "Vista previa" : "Preview"} options={es ? ["Componentes", "Pantalla de reserva"] : ["Components", "Booking screen"]} value={view} onSelect={setView} />
        <div data-theme={mode} style={variables}>
          <BookingPreview key={view} locale={locale} screen={view === 1} />
        </div>
      </section>
    </div>
  );
}
