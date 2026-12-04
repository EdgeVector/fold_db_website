import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

const description = 'Back up your LastDB, recover it on a new Mac, and share a database with people you choose. Your Mac encrypts the data before it leaves.';

export default function Cloud() {
  return (
    <>
      <Helmet>
        <title>LastDB Cloud — Backup and sharing</title>
        <meta name="description" content={description} />
        <meta property="og:title" content="LastDB Cloud — Backup and sharing" />
        <meta property="og:description" content={description} />
        <meta name="twitter:title" content="LastDB Cloud — Backup and sharing" />
        <meta name="twitter:description" content={description} />
        <meta property="og:url" content="https://thelastdb.com/cloud" />
        <link rel="canonical" href="https://thelastdb.com/cloud" />
      </Helmet>
      <section className="fg-hero" id="what">
        <div className="fg-eyebrow">LastDB Cloud</div>
        <h1>Back up and share <em>your LastDB.</em></h1>
        <div className="fg-hero-row">
          <p>Keep your Macs in sync, recover your databases, and share with people you choose. LastDB Cloud is built into LastDB. Your Mac encrypts the data before it leaves.</p>
          <div className="fg-actions">
            <a className="fg-btn fg-btn-primary" href="#access">Set up cloud backup</a>
            <a className="fg-btn" href="#pricing">See pricing</a>
          </div>
        </div>
      </section>

      <figure className="fg-figure cloud-figure" id="paths">
        <ol className="cloud-transfer" aria-label="How a shared change travels">
          <li><strong>Ana’s Mac</strong><span>Encrypts a change</span></li>
          <li><strong>LastDB Cloud</strong><span>Stores and relays encrypted data</span></li>
          <li><strong>Ben’s Mac</strong><span>Decrypts the change</span></li>
        </ol>
        <figcaption>Ana shares a database with Ben. The default database can also be shared, with access controlled by signed grants.</figcaption>
      </figure>

      <section className="fg-section" id="pricing">
        <div className="fg-rail">Pricing</div>
        <div className="fg-body">
          <h2>$10 USD a month for 1 TiB.</h2>
          <p>The subscription includes encrypted cloud storage for backup and sharing, plus publishing to the App Registry. Subscription status belongs to your node’s cloud account; it is separate from the access grants you give database members.</p>
          <p>Local use and installing published apps are free. They do not include paid cloud storage. <Link to="/docs/sharing">See how sharing grants work →</Link></p>
        </div>
      </section>

      <section className="fg-section cloud-account-note" aria-label="Cloud account privacy">
        <div className="fg-rail">Account</div>
        <div className="fg-body">
          <h2>No name, email, or phone number at signup.</h2>
          <p>Your node’s public key identifies your account. Stripe handles checkout. We use an opaque reference to link your subscription status to your cloud account. Your billing email and card details stay out of your cloud account.</p>
        </div>
      </section>

      <section className="fg-section" id="access">
        <div className="fg-rail">Setup</div>
        <div className="fg-body">
          <h2>Connect your Mac.</h2>
          <p>Install LastDB, connect your cloud account, and confirm payment and backup status. The setup guide walks through each step.</p>
          <div className="fg-actions">
            <Link className="fg-btn fg-btn-primary" to="/docs/backup-recovery#connect">Set up cloud backup</Link>
            <Link className="fg-btn" to="/docs/sharing">Share a database</Link>
          </div>
          <p className="fg-more"><Link to="/docs/backup-recovery#restore">Recover on a new Mac →</Link> · <Link to="/docs/publishing">Publish an app →</Link></p>
          <p>Read the <a href="/cloud/privacy">Cloud Privacy Policy</a> and <a href="/cloud/terms">Cloud Terms of Service</a>.</p>
        </div>
      </section>
    </>
  );
}
