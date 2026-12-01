import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import CopyBlock from '../components/CopyBlock';

const description = 'Back up your LastDB, recover it on a new Mac, and share a database with people you choose. Your Mac encrypts the data before it leaves.';

export default function Cloud() {
  return (
    <main>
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
          <p>Recover your personal database on a new Mac, keep your Macs in sync, or share a database with people you choose. Your Mac encrypts the data before it leaves.</p>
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
        <figcaption>Ana shares her project database with Ben. Her personal database stays private.</figcaption>
      </figure>

      <section className="fg-section" id="pricing">
        <div className="fg-rail">Pricing</div>
        <div className="fg-body">
          <h2>$10 USD a month for 1 TiB.</h2>
          <p>The subscription includes encrypted cloud storage and lets a developer publish apps to the App Registry. Anyone can install and use a published app for free.</p>
          <p>You can build and use LastDB on your own Mac for free, without a cloud account. <Link to="/developer#share">See how database sharing works →</Link></p>
        </div>
      </section>

      <section className="fg-section" id="access">
        <div className="fg-rail">Setup</div>
        <div className="fg-body">
          <h2>Connect your Mac.</h2>
          <p>Start with <Link to="/docs/install">LastDB installed</Link> and your recovery phrase saved somewhere you can reach if you lose this Mac. You’ll need the phrase to restore your personal database.</p>
          <ol className="fg-steps">
            <li><span className="fg-num" aria-hidden="true">01</span><div>
              <h3>Register your node and open checkout.</h3>
              <p>Your node registers with its public key. Open the Stripe link printed by the second command to start your subscription. Stripe may still list the plan under its former name, Exemem Cloud Storage.</p>
              <CopyBlock text={'lastdb backup connect --env prod\nlastdb cloud payment checkout'} />
            </div></li>
            <li><span className="fg-num" aria-hidden="true">02</span><div>
              <h3>Check your subscription.</h3>
              <p>After checkout, run this on the same Mac to see your payment status. Use <code>lastdb cloud payment portal</code> to manage billing.</p>
              <CopyBlock text="lastdb cloud payment status" />
            </div></li>
          </ol>
          <p><a href="https://exemem.com/privacy">Cloud privacy policy</a> · <a href="https://exemem.com/terms">Cloud terms of service</a></p>
        </div>
      </section>
    </main>
  );
}
