export default function AuthLayout({ children }) {
    return (
        <div className="auth-page">
            <aside className="auth-aside" aria-label="A calmer way to plan">
                <div className="auth-aside-top">
                    <div className="auth-symbol" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                    </div>
                    <span className="auth-aside-label">A calmer way to plan</span>
                </div>

                <div className="auth-aside-copy">
                    <span className="auth-aside-kicker">MAKE SPACE FOR WHAT MATTERS</span>
                    <h1>Small steps.<br />Clear mind.</h1>
                    <p>Bring your plans into focus and give your best ideas room to grow.</p>
                </div>

                <div className="auth-aside-note">
                    <span className="auth-note-check" aria-hidden="true">✓</span>
                    <span>One thing at a time is still progress.</span>
                </div>
                <div className="auth-aside-orbit orbit-one" aria-hidden="true" />
                <div className="auth-aside-orbit orbit-two" aria-hidden="true" />
            </aside>

            <main className="auth-main">
                <div className="auth-mobile-symbol" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                </div>
                <div className="auth-content">{children}</div>
                <p className="auth-footer">A little structure can make a big difference.</p>
            </main>
        </div>
    );
}
