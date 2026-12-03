import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import CopyBlock from '../components/CopyBlock';
import { OPERATION_COMMANDS } from '../content/operations';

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
          <p>LastDB Cloud is the backup and sharing service built into LastDB. Recover your personal database and selected owned databases on a new Mac, keep your Macs in sync, or share a database with people you choose. Your Mac encrypts the data before it leaves.</p>
          <div className="fg-actions">
            <a className="fg-btn fg-btn-primary" href="#access">Set up cloud backup</a>
            <a className="fg-btn" href="#pricing">See pricing</a>
          </div>
        </div>
      </section>

      <section className="fg-section cloud-account-note" aria-label="Cloud account privacy">
        <div className="fg-rail">Account</div>
        <div className="fg-body">
          <h2>We don’t collect your name, email, or phone number at signup.</h2>
          <p>Your node’s public key identifies your account. Stripe handles checkout. We use an opaque reference to link your subscription status to your cloud account. Your billing email and card details stay out of your cloud account.</p>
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
          <p>The subscription includes encrypted cloud storage and lets a developer publish apps to the App Registry. Anyone can install and use a published app for free.</p>
          <p>You can build and use LastDB on your own Mac for free, without a cloud account. <Link to="/developer#share">See how database sharing works →</Link></p>
        </div>
      </section>

      <section className="fg-section" id="access">
        <div className="fg-rail">Setup</div>
        <div className="fg-body">
          <h2>Connect your Mac.</h2>
          <p>Start with <Link to="/docs/install">LastDB installed</Link> and your recovery phrase saved somewhere secure. The phrase restores the default database and can restore owned databases selected by ID; received shares need their own access material. If needed, display the phrase again in a terminal with <code>lastdb identity recovery-phrase</code> and confirm the prompt. Anyone with the phrase can control the account.</p>
          <ol className="fg-steps">
            <li><span className="fg-num" aria-hidden="true">01</span><div>
              <h3>Register your node and open checkout.</h3>
              <p>Your Mac signs the registration request. The first command registers the node and saves its backup connection. Check the result. If it says <code>restart_required: true</code>, restart LastDB with its service manager, then check status. The second command prints your Stripe checkout link.</p>
              <CopyBlock text={`${OPERATION_COMMANDS.connectBackup}\nlastdb cloud payment checkout`} />
              <p>If your installed version of <code>lastdb cloud --help</code> omits <code>connect</code>, use <code>lastdb backup connect --env prod</code> for the first command.</p>
            </div></li>
            <li><span className="fg-num" aria-hidden="true">02</span><div>
              <h3>Check your subscription.</h3>
              <p>After checkout, run this on the same Mac to see your payment status. Use <code>lastdb cloud payment portal</code> to manage billing.</p>
              <CopyBlock text="lastdb cloud payment status" />
            </div></li>
          </ol>
          <p>Read the <a href="/cloud/privacy">Cloud Privacy Policy</a> and <a href="/cloud/terms">Cloud Terms of Service</a>.</p>
        </div>
      </section>
    </>
  );
}
