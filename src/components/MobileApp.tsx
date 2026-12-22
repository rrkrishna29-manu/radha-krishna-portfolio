
export function MobileApp() {
  return (
    <section
      id="mobile-app"
      className="section"
      style={{ paddingTop: "80px", paddingBottom: "80px" }}
    >
      <div className="wrap">
        <div
          style={{
            border: "1px solid rgba(34,211,238,0.3)",
            borderRadius: "20px",
            padding: "clamp(24px, 5vw, 55px)",
            background: "linear-gradient(135deg, #10232c, #0b1118)",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "30px",
          }}
        >
          <div style={{ flex: "1 1 300px" }}>
            <p className="mono frame-label">EXPLORE MY MOBILE APP</p>

            <h2 className="h2">
              My Portfolio.
              <br />
              <span style={{ color: "#22d3ee" }}>In Your Pocket.</span>
            </h2>

            <p className="lede">
              Explore my creative portfolio, latest design projects,
              professional experience and resume through my official
              RK VISUAL STUDIO Android application.
            </p>

            <a
              href="https://drive.google.com/uc?export=download&id=10ft2diM-tE6tu6yllrlEZI4pzTrYE69v"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
                marginTop: "24px",
                padding: "15px 24px",
                borderRadius: "40px",
                background: "#22d3ee",
                color: "#071117",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              ↓ Download Android App
            </a>

            <p style={{ fontSize: "12px", opacity: 0.65, marginTop: "14px" }}>
              Android Application · APK Download
            </p>
          </div>

          <div
            style={{
              flex: "0 1 220px",
              textAlign: "center",
              padding: "25px",
              borderRadius: "20px",
              border: "1px solid rgba(34,211,238,0.25)",
              background: "rgba(255,255,255,0.04)",
            }}
          >
            <div style={{ fontSize: "75px" }}>📱</div>
            <h3>RK VISUAL STUDIO</h3>
            <p style={{ fontSize: "13px", opacity: 0.7 }}>
              Official Android App
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
