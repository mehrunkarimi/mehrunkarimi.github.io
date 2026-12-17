import React, { useState, useRef, useEffect } from "react";
import {
  projects,
  introduction,
  pages,
  route,
  profile as me,
  research as r,
  filters,
} from "./content";
const url = (s) => import.meta.env.BASE_URL + s;
const href = (s) => url(s ? s + "/" : "");
const num = (i) => String(i + 1).padStart(2, "0");
const featured = projects.filter((p) => p.featured);
const slides = [introduction, ...featured];
function Photo({ pic, priority = false, full = false, ...props }) {
  return (
    <img
      {...props}
      src={url(pic.src)}
      alt={pic.alt}
      srcSet={
        !full && pic.small
          ? url(pic.small) + " 900w, " + url(pic.src) + " 2200w"
          : undefined
      }
      width={pic.width}
      height={pic.height}
      style={{
        "--focus": pic.focus || "center",
        "--mobile": pic.mobile || pic.focus || "center",
      }}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
    />
  );
}
function Arrow({ back = false }) {
  return (
    <svg
      aria-hidden="true"
      width="26"
      height="18"
      viewBox="0 0 26 18"
      style={{ transform: back ? "rotate(180deg)" : undefined }}
    >
      <path
        d="M1 9h23m-7-7 7 7-7 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.95"
      />
    </svg>
  );
}
function Controls({ index, total, move }) {
  return (
    <div className="controls">
      <span>{num(index)}</span>
      <i aria-hidden="true">/</i>
      <span>{num(total - 1)}</span>
      {[-1, 1].map((d) => (
        <button
          key={d}
          aria-label={d < 0 ? "Previous" : "Next"}
          onClick={() => move(d)}
        >
          <Arrow back={d < 0} />
        </button>
      ))}
    </div>
  );
}
function useGestures(move, disabled = false) {
  const touch = useRef();
  useEffect(() => {
    function key(e) {
      if (disabled || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === "ArrowLeft") move(-1);
      if (e.key === "ArrowRight") move(1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [move, disabled]);
  return {
    onTouchStart: (e) => (touch.current = e.touches[0]),
    onTouchEnd: (e) => {
      if (disabled || !touch.current) return;
      const dx = e.changedTouches[0].clientX - touch.current.clientX,
        dy = e.changedTouches[0].clientY - touch.current.clientY;
      if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.4))
        move(dx < 0 ? 1 : -1);
    },
  };
}
function Modal({ close, label, children }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;

    const trigger = document.activeElement;
    el.showModal();
    return () => {
      el.close();
      trigger?.focus();
    };
  }, []);
  return (
    <dialog
      aria-label={label}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      {children}
    </dialog>
  );
}
function Brand() {
  return (
    <a className="brand" aria-label={me.name} href={href("")}>
      <svg
        viewBox="0 0 46 28"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
      >
        <path d="M2 27V2.8L14 22 26 2.8V27M44 1 27 14l17 13" />
      </svg>
    </a>
  );
}

function MenuIcon() {
  return (
    <span className="bars" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}
function Header({ overlay, open, set, current }) {
  const dialog = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    if (open) el.showModal();
    else if (el.open) el.close();
  }, [open]);
  return (
    <>
      <header className={overlay ? "over" : ""}>
        <Brand />
        <button
          className="toggle"
          aria-label="Menu"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => set(true)}
        >
          <MenuIcon />
        </button>
      </header>
      <dialog
        className="navigation"
        aria-label="Navigation"
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          set(false);
        }}
      >
        <header>
          <Brand />
          <button
            className="toggle"
            aria-label="Close"
            onClick={() => set(false)}
          >
            <MenuIcon />
          </button>
        </header>
        <nav>
          {["works", "research", "about", "contact"].map((path, i) => (
            <a
              key={path}
              href={href(path)}
              style={{ "--delay": 80 + i * 75 + "ms" }}
              aria-current={path === current ? "page" : undefined}
            >
              {path === "works" ? "Portfolio" : pages[path]}
            </a>
          ))}
        </nav>
      </dialog>
    </>
  );
}
function Signature() {
  const name = me.name.trim();
  const split = name.lastIndexOf(" ");
  return split < 0 ? name : <>{name.slice(0, split)} <i>{name.slice(split + 1)}</i></>;
}
function Hero({ open }) {
  const [i, set] = useState(0),
    p = slides[i],
    n = slides.length;
  const pending = useRef(0);
  const [previous, savePrevious] = useState(null);
  const [loaded, remember] = useState([0]);
  useEffect(() => {
    remember((prev) => [
      ...new Set([...prev, i, (i + 1) % n, (i + n - 1) % n]),
    ]);
  }, [i, n]);
  function move(d) {
    const target = (pending.current + d + n) % n;
    pending.current = target;
    const photo = new Image();
    const { src, small } = slides[target].cover;
    if (small) photo.srcset = url(small) + " 900w, " + url(src) + " 2200w";
    photo.src = url(src);
    photo
      .decode()
      .catch(() => {})
      .then(() => {
        if (pending.current === target && target !== i) {
          savePrevious(i);
          set(target);
        }
      });
  }
  return (
    <section className="hero" {...useGestures(move, open)}>
      {slides.map(
        ({ cover }, j) =>
          (j === i || loaded.includes(j)) && (
            <Photo
              key={j}
              aria-hidden={j !== i}
              className={j === i ? "active" : j === previous ? "outgoing" : ""}
              pic={
                cover.slideFocus
                  ? {
                      ...cover,
                      focus: cover.slideFocus,
                      mobile: cover.mobile || cover.focus,
                    }
                  : cover
              }
              priority={j === i}
              sizes="100vw"
            />
          ),
      )}
      <div className="caption" aria-live="polite">
        <div key={i}>
          <div className="meta">
            {p.category}
            {p.location && (
              <>
                <em />
                {p.location}
              </>
            )}
          </div>
          <h1 className={i === 0 ? "signature" : undefined}>{i === 0 ? <Signature /> : p.title}</h1>
          {p.statement ? (
            <p>{p.statement}</p>
          ) : (
            <a className="action" href={href(route(p))}>
              View Project <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
      <Controls index={i} total={n} move={move} />
      
    </section>
  );
}
function Works({ path }) {
  const [filter, set] = useState(path === "works" ? "All" : pages[path]),
    [index, toggle] = useState(false);
  const items = projects.filter(
    (p) => filter === "All" || p.tags.includes(filter),
  );
  return (
    <section className="page works">
      <div className="worksTitle">
        <h1>Selected <i>Works</i></h1>
        
      </div>
      <div className="toolbar">
        <select
          aria-label="Filter projects"
          value={filter}
          onChange={(e) => set(e.target.value)}
        >
          {filters.map((f) => (
            <option key={f} value={f}>
              {f === "All" ? "All disciplines" : f}
            </option>
          ))}
        </select>
        <div>
          {filters.map((f) => (
            <button key={f} aria-pressed={f === filter} onClick={() => set(f)}>
              {f}
            </button>
          ))}
        </div>
        <div>
          {["Gallery", "Index"].map((s, i) => (
            <button
              key={s}
              aria-pressed={index === !!i}
              onClick={() => toggle(!!i)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div key={filter + index} className={index ? "index" : "gallery"}>
        {items.map((p, i) => (
          <a href={href(route(p))} key={p.id}>
            {index && <small>{num(projects.indexOf(p))}</small>}
            <div className="thumb">
              <Photo
                pic={p.cover}
                priority={!index && !i}
                sizes="(max-width:700px) 100vw, 55vw"
              />
              
            </div>
            <strong>{p.title}</strong>
            {index && <span>{p.location}</span>}
            <span>{p.category}</span>
            {index && <span>{p.year}</span>}
          </a>
        ))}
      </div>
    </section>
  );
}
function Viewer({ images, start, close }) {
  const [i, set] = useState(start),
    [zoom, scale] = useState(false);
  function move(d) {
    scale(false);
    set((j) => (j + d + images.length) % images.length);
  }
  const gestures = useGestures(move);
  return (
    <Modal close={close} label="Project images">
      <div className="viewer">
        <header>
          <button onClick={() => scale(!zoom)}>
            {zoom ? "Zoom out" : "Zoom in"}
          </button>
          <button onClick={close}>
            Close <b className="cross" />
          </button>
        </header>
        <div
          key={i}
          className={zoom ? "frame zoom" : "frame"}
          {...(!zoom && gestures)}
        >
          <Photo full priority pic={images[i]} />
        </div>
        <div>
          
          {images.length > 1 && (
            <Controls index={i} total={images.length} move={move} />
          )}
        </div>
      </div>
    </Modal>
  );
}
function Comparison({ before, after }) {
  const [pos, set] = useState(50);
  return (
    <figure>
      <div className="compare" style={{ "--pos": pos + "%" }}>
        <Photo pic={after} />
        <Photo pic={before} />
        <input
          type="range"
          aria-label="Before image percentage"
          value={pos}
          onChange={(e) => set(e.target.value)}
        />
      </div>
      <figcaption>
        Before <span>After</span>
      </figcaption>
    </figure>
  );
}
function Facts({ data }) {
  return (
    <dl>
      {Object.entries(data)
        .filter(([, v]) => v)
        .map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
    </dl>
  );
}
function Detail({ p }) {
  const [current, view] = useState(null),
    images = [p.cover, ...p.gallery, ...p.drawings],
    next = projects[(projects.indexOf(p) + 1) % projects.length];
  function photo(pic, i) {
    return (
      <button
        aria-label={"Enlarge · " + pic.alt}
        className={
          "open " + (i === 0 ? "cover" : i > p.gallery.length ? "drawing" : "")
        }
        key={i}
        onClick={() => view(i)}
      >
        <Photo pic={pic} priority={!i} />
        
      </button>
    );
  }
  return (
    <article>
      {photo(p.cover, 0)}
      <section className="split">
        <div>
          <h1>{p.title}</h1>
          <p>{p.description}</p><p>{p.approach}</p>
        </div>
        <Facts
          data={{
            Category: p.category,
            Location: p.location,
            Year: p.year,
            Area: p.area,
            Status: p.status,
            "Architectural Design": p.design,
            "3D Visualization": p.visualization,
          }}
        />
      </section>
      {p.before && p.after && <Comparison {...p} />}
      <div className="sequence">
        {images.map((pic, i) => (i ? photo(pic, i) : null))}
      </div>
      <a className="next" href={href(route(next))}>
        <Photo pic={next.cover} />
        
        <div>
          <small>Next Project</small>
          {next.title} <Arrow />
        </div>
      </a>
      {current !== null && (
        <Viewer start={current} images={images} close={() => view(null)} />
      )}
    </article>
  );
}
function List({ title, items }) {
  return (
    items.length > 0 && (
      <section className="list">
        <small>{title}</small>
        <ul>
          {items.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>
    )
  );
}
const cv = me.cv && (
  <a download href={url(me.cv)}>
    Download CV ↓
  </a>
);
function Editorial({ path }) {
  return (
    <section className={"page editorial " + path + "-page"}>
      <h1>{pages[path]}</h1>
      {path === "about" ? (
        <div className="split">
          <div>
            {me.portrait && <Photo className="portrait" priority pic={me.portrait} />}
            <List title="Software" items={me.software} />
            {cv}
          </div>
          <div>
            {me.bio.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <List title="Experience" items={me.experience} />
            <List title="Education" items={me.education} />
          </div>
        </div>
      ) : path === "research" ? (
        <div className="split">
          <List title="Research interests" items={r.interests} />
          <div>
            <h2>{r.title}</h2>
            <p>{r.abstract}</p>
            <Facts
              data={{
                Authors: r.authors,
                Status: r.status,
                "Journal / conference": r.journal,
                DOI: r.doi && <a href={"https://doi.org/" + r.doi}>{r.doi}</a>,
              }}
            />
            {r.diagrams.map((pic) => (
              <Photo key={pic.src} pic={pic} />
            ))}
            {r.pdf && (
              <a download href={url(r.pdf)}>
                Download PDF ↓
              </a>
            )}
          </div>
        </div>
      ) : (
        <div className="contact">
          <div className="contactImage">
            <Photo priority pic={featured[0].cover} />
            
          </div>
          <h2 className="signature"><Signature /></h2>
          {me.role}
          <br />
          {me.location}
          {me.email && (
            <a className="email" href={"mailto:" + me.email}>
              {me.email}
            </a>
          )}
          {(me.WhatsApp || me.Instagram) && (
            <nav className="contact-methods" aria-label="Direct contact">
              {me.WhatsApp && <a href={me.WhatsApp} target="_blank" rel="noopener noreferrer">
                <small>WhatsApp</small>
                <bdi dir="ltr">{("+" + me.WhatsApp.split("/")[3]).replace(/^\+968(\d{4})(\d{4})$/, "+968 $1 $2")}</bdi>
                <span aria-hidden="true">↗</span>
              </a>}
              {me.Instagram && <a href={me.Instagram} target="_blank" rel="noopener noreferrer">
                <small>Instagram</small><bdi dir="ltr">@{me.Instagram.split("/")[3]}</bdi>
                <span aria-hidden="true">↗</span>
              </a>}
            </nav>
          )}
          <div className="contact-extras">
            {me.LinkedIn && <a href={me.LinkedIn} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}
            {cv}
          </div>
        </div>
      )}
    </section>
  );
}
export default function App({ path }) {
  const [open, set] = useState(false),
    p = projects.find((p) => route(p) === path);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("seen");
          observer.unobserve(e.target);
        }
      }),
    );
    document.querySelectorAll(".sequence button").forEach((el) => {
      el.classList.add("reveal");
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <Header current={path} overlay={!path || p} open={open} set={set} />
      <main>
        {!path ? (
          <Hero open={open} />
        ) : p ? (
          <Detail p={p} />
        ) : ["about", "contact", "research"].includes(path) ? (
          <Editorial path={path} />
        ) : (
          <Works path={path} />
        )}
      </main>
      {path && (
        <footer>
          <a href={href("")}>{me.name}</a>
          <a href={href("works")}>Selected Works</a>
          <a href={href("contact")}>Contact</a>
        </footer>
      )}
    </>
  );
}
