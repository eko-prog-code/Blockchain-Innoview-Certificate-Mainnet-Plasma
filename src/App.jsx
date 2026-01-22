import { useEffect, useState, useMemo } from "react";
import { ethers } from "ethers";
import { ABI } from "./abi";
import {
  Award,
  User,
  ShieldCheck,
  Wallet,
  FileText,
  Building,
  Search,
  Fingerprint,
  ExternalLink,
  Hash,
  CheckCircle,
  XCircle,
  RefreshCw
} from "lucide-react";
import "./App.css";

const CONTRACT_ADDRESS = "0xD0b8e8d9Bcc0754d492506A4f922FF3047d0eBcc";
const BLOCKCHAIN_URL = "https://plasmascan.to/address/0xD0b8e8d9Bcc0754d492506A4f922FF3047d0eBcc";
const RPC_URL = "https://rpc.plasma.to";

export default function App() {
  const [certs, setCerts] = useState([]);
  const [account, setAccount] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [filter, setFilter] = useState("");
  const [certificateIdStatus, setCertificateIdStatus] = useState({
    loading: false,
    exists: false,
    message: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [networkInfo, setNetworkInfo] = useState(null);
  const [debugInfo, setDebugInfo] = useState("");

  const [form, setForm] = useState({
    recipient: "",
    certificateId: "",
    title: "Sertifikat Penghargaan",
    description: "",
    issuedFrom: "InnoView Indo Tech Academy"
  });

  // Debug log untuk filteredCerts
  const filteredCerts = useMemo(() => {
    const result = certs.filter(c =>
      (c.recipientName && c.recipientName.toLowerCase().includes(filter.toLowerCase())) ||
      (c.certificateIdString && c.certificateIdString.toLowerCase().includes(filter.toLowerCase()))
    );
    console.log("🔍 filteredCerts:", result.length, "items:", result);
    return result;
  }, [certs, filter]);

  const validateCertificateId = (id) => {
    const pattern = /^IIT-\d{6}-\d{6}$/;
    return pattern.test(id);
  };

  const checkCertificateIdExists = async (certificateId) => {
    if (!certificateId || !validateCertificateId(certificateId)) {
      return false;
    }

    try {
      const provider = new ethers.JsonRpcProvider(RPC_URL);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
      const exists = await contract.isCertificateIdExists(certificateId);
      return exists;
    } catch (error) {
      console.error("Error checking certificate ID:", error);
      return false;
    }
  };

  const handleCertificateIdChange = async (e) => {
    const value = e.target.value;
    setForm({ ...form, certificateId: value });

    if (value && validateCertificateId(value)) {
      setCertificateIdStatus({ loading: true, exists: false, message: "Checking..." });
      const exists = await checkCertificateIdExists(value);
      setCertificateIdStatus({
        loading: false,
        exists,
        message: exists ? "Certificate ID already exists" : "Certificate ID is available"
      });
    } else if (value) {
      setCertificateIdStatus({
        loading: false,
        exists: false,
        message: "Format should be: IIT-123456-123456"
      });
    } else {
      setCertificateIdStatus({ loading: false, exists: false, message: "" });
    }
  };

  const checkNetworkConnection = async () => {
    try {
      console.log("🔌 Checking network connection to:", RPC_URL);
      const provider = new ethers.JsonRpcProvider(RPC_URL);
      
      const network = await provider.getNetwork();
      console.log("🌐 Network detected:", network);
      
      setNetworkInfo({
        chainId: Number(network.chainId),
        name: network.name === "unknown" ? "Plasma Mainnet" : network.name,
        success: true
      });
      
      return true;
    } catch (err) {
      console.error("❌ Network connection failed:", err);
      setNetworkInfo({
        chainId: null,
        name: "Connection Failed",
        success: false,
        error: err.message
      });
      return false;
    }
  };

  const loadCertificates = async () => {
    setLoading(true);
    setError(null);
    setDebugInfo("");
    
    try {
      console.log("📥 Loading certificates from blockchain...");
      console.log("📍 Using RPC:", RPC_URL);
      console.log("📄 Contract address:", CONTRACT_ADDRESS);
      
      const isConnected = await checkNetworkConnection();
      if (!isConnected) {
        throw new Error("Cannot connect to Plasma network. Please check RPC URL.");
      }
      
      const provider = new ethers.JsonRpcProvider(RPC_URL);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
      
      const totalIssued = await contract.totalIssued();
      const total = Number(totalIssued);
      console.log("📊 Total certificates issued:", total);
      
      if (total === 0) {
        console.log("ℹ️ No certificates found in contract");
        setCerts([]);
        setDebugInfo("No certificates found in contract");
        return;
      }
      
      const data = await contract.getAllCertificates();
      console.log("📦 Raw data from blockchain:", data);
      
      const formattedCerts = data.map((cert, index) => ({
        index: index,
        certificateId: Number(cert.certificateId),
        recipientName: cert.recipientName || "No Name",
        certificateIdString: cert.certificateIdString || "No ID",
        title: cert.title || "No Title",
        description: cert.description || "",
        issuedFrom: cert.issuedFrom || "No Issuer",
        issuedAt: Number(cert.issuedAt) || Date.now() / 1000
      }));
      
      console.log("✅ Formatted certificates DETAILED:", JSON.stringify(formattedCerts, null, 2));
      console.log("✅ Formatted certificates count:", formattedCerts.length);
      
      setDebugInfo(`Loaded ${formattedCerts.length} certificate(s)`);
      setCerts(
        formattedCerts.sort(
          (a, b) => b.issuedAt - a.issuedAt
        )
      );
      
    } catch (err) {
      console.error("❌ Error loading certificates:", err);
      setError("Failed to load certificates: " + err.message);
      setDebugInfo("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCertificates();
    
    const interval = setInterval(() => {
      loadCertificates();
    }, 60000);
    
    return () => clearInterval(interval);
  }, []);

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("MetaMask tidak ditemukan");
      return;
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const addr = await signer.getAddress();
      setAccount(addr);

      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
      const owner = await contract.ownerAddress();
      setIsOwner(owner.toLowerCase() === addr.toLowerCase());
      
      try {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: '0x2611', // 9745 in hex (dari dokumentasi: 0x2611)
            chainName: 'Plasma Mainnet Beta',
            nativeCurrency: {
              name: 'XPL',
              symbol: 'XPL',
              decimals: 18
            },
            rpcUrls: ['https://rpc.plasma.to'],
            blockExplorerUrls: ['https://plasmascan.to/']
          }]
        });
      } catch (addError) {
        console.log("ℹ️ Plasma network already added or user denied:", addError);
      }
      
    } catch (error) {
      console.error("❌ Error connecting wallet:", error);
      alert("Gagal menghubungkan wallet: " + error.message);
    }
  };

  const submitCertificate = async () => {
    if (!isOwner) {
      alert("Hanya owner yang dapat menerbitkan sertifikat");
      return;
    }

    if (!form.recipient || !form.title || !form.certificateId) {
      alert("Nama penerima, judul, dan ID Sertifikat wajib diisi");
      return;
    }

    if (!validateCertificateId(form.certificateId)) {
      alert("Format ID Sertifikat tidak valid. Gunakan format: IIT-123456-123456");
      return;
    }

    if (certificateIdStatus.exists) {
      alert("ID Sertifikat sudah digunakan. Gunakan ID yang berbeda.");
      return;
    }

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

      console.log("📝 Issuing certificate with data:", form);
      
      const tx = await contract.issueCertificate(
        form.recipient,
        form.certificateId,
        form.title,
        form.description,
        form.issuedFrom
      );

      console.log("🔄 Transaction sent:", tx.hash);
      
      await tx.wait();
      console.log("✅ Transaction confirmed");
      
      await loadCertificates();

      setForm({
        recipient: "",
        certificateId: "",
        title: "Sertifikat Penghargaan",
        description: "",
        issuedFrom: "InnoView Indo Tech Academy"
      });

      setCertificateIdStatus({ loading: false, exists: false, message: "" });

      alert("Sertifikat berhasil diterbitkan!");
    } catch (error) {
      console.error("❌ Error issuing certificate:", error);
      alert("Gagal menerbitkan sertifikat: " + error.message);
    }
  };

  return (
    <div className="app-container">
      <div className="main-wrapper">

        {/* HEADER */}
        <div className="header">
          <Award size={44} />
          <h2>Blockchain Innoview Certificate</h2>
          <p>Innoview Indo Tech Academy</p>
        </div>

        {/* NETWORK STATUS */}
        <div className="card network-card">
          <div className="network-status">
            <div className="status-indicator">
              <div className={`status-dot ${networkInfo?.success ? 'connected' : 'disconnected'}`}></div>
              <span>
                {networkInfo?.success 
                  ? `✅ Connected to ${networkInfo.name} (Chain ID: ${networkInfo.chainId})`
                  : '❌ Disconnected from Plasma Network'
                }
              </span>
            </div>
            <small>RPC: {RPC_URL}</small>
            {debugInfo && <small className="debug-info">Debug: {debugInfo}</small>}
          </div>
          <button 
            className="btn-refresh" 
            onClick={loadCertificates}
            disabled={loading}
          >
            <RefreshCw size={16} />
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {/* WALLET */}
        <div className="card">
          {account ? (
            <div className="wallet-info">
              {isOwner ? (
                <b><ShieldCheck size={16}/> OWNER</b>
              ) : (
                <b><User size={16}/> AKUN TAMU</b>
              )}
              <small>{account.slice(0, 6)}...{account.slice(-4)}</small>
            </div>
          ) : (
            <button className="btn-primary" onClick={connectWallet}>
              <Wallet size={18}/> Akses Owner
            </button>
          )}
        </div>

        {/* ERROR DISPLAY */}
        {error && (
          <div className="card error-card">
            <XCircle size={20} color="#ef4444" />
            <div className="error-content">
              <p><strong>Error:</strong> {error}</p>
              <div className="error-actions">
                <button onClick={loadCertificates}>Try Again</button>
                <button onClick={() => setError(null)} className="btn-secondary">Dismiss</button>
              </div>
            </div>
          </div>
        )}

        {/* LOADING STATE */}
        {loading && (
          <div className="card loading-card">
            <div className="loading-spinner"></div>
            <p>Memuat sertifikat dari blockchain...</p>
          </div>
        )}

        {/* FORM OWNER */}
        {isOwner && (
          <div className="card">
            <h3>Input Sertifikat</h3>

            <div className="form-group">
              <label><User size={16}/> Nama Penerima</label>
              <input
                placeholder="Nama lengkap penerima"
                value={form.recipient}
                onChange={e =>
                  setForm({ ...form, recipient: e.target.value })
                }
              />
            </div>

            <div className="form-group">
              <label><Hash size={16}/> ID Sertifikat</label>
              <div className="certificate-id-input-group">
                <input
                  placeholder="Contoh: IIT-230288-220126"
                  value={form.certificateId}
                  onChange={handleCertificateIdChange}
                  className={certificateIdStatus.exists ? "input-error" : ""}
                />
                {certificateIdStatus.loading && (
                  <div className="status-indicator loading">Checking...</div>
                )}
                {!certificateIdStatus.loading && certificateIdStatus.message && (
                  <div className={`status-indicator ${certificateIdStatus.exists ? 'error' : 'success'}`}>
                    {certificateIdStatus.exists ? <XCircle size={14} /> : <CheckCircle size={14} />}
                    {certificateIdStatus.message}
                  </div>
                )}
              </div>
              <small className="hint">Format: IIT-123456-123456</small>
            </div>

            <div className="form-group">
              <label><FileText size={16}/> Judul Sertifikat</label>
              <input
                value={form.title}
                onChange={e =>
                  setForm({ ...form, title: e.target.value })
                }
              />
            </div>

            <div className="form-group">
              <label>Deskripsi / Alasan</label>
              <textarea
                rows="3"
                value={form.description}
                onChange={e =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>

            <div className="form-group">
              <label><Building size={16}/> Penyelenggara</label>
              <input
                value={form.issuedFrom}
                onChange={e =>
                  setForm({ ...form, issuedFrom: e.target.value })
                }
              />
            </div>

            <button 
              className="btn-primary" 
              onClick={submitCertificate}
              disabled={certificateIdStatus.exists || loading}
            >
              <Award size={18}/> Terbitkan Sertifikat
            </button>
          </div>
        )}

        {/* BLOCKCHAIN */}
        <div className="card blockchain-card">
          <Fingerprint size={32} />
          <div className="blockchain-info">
            <h4>Contract Verified on Plasmascan</h4>
            <p>All certificates are stored on Plasma Blockchain</p>
          </div>
          <a
            href={BLOCKCHAIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline"
          >
            <ExternalLink size={18}/> View on Blockchain
          </a>
        </div>

        {/* LIST */}
        <div className="card">
          <div className="list-header">
            <h3>Daftar Sertifikat</h3>
            {certs.length > 0 && (
              <span className="badge">{certs.length} sertifikat</span>
            )}
          </div>

          <div className="form-group">
            <label><Search size={16}/> Cari Nama atau ID Sertifikat</label>
            <input
              placeholder="Cari nama penerima atau ID Sertifikat..."
              value={filter}
              onChange={e => setFilter(e.target.value)}
            />
          </div>

          {!loading && filteredCerts.length === 0 && certs.length === 0 ? (
            <div className="empty-state">
              <Award size={48} color="#9ca3af" />
              <p>Belum ada sertifikat</p>
              {isOwner && <small>Connect wallet as owner to issue certificates</small>}
            </div>
          ) : !loading && filteredCerts.length === 0 && certs.length > 0 ? (
            <div className="empty-state">
              <Search size={48} color="#9ca3af" />
              <p>Tidak ada hasil untuk "{filter}"</p>
              <small>Coba dengan kata kunci lain</small>
            </div>
          ) : null}

          {filteredCerts.map((c, i) => {
            console.log(`🎨 Rendering certificate ${i}:`, c);
            return (
              <div key={`cert-${i}-${c.certificateId}`} className="cert-item">
                {/* DEBUG INFO */}
                <div className="debug-badge">ID: {c.certificateId}</div>
                
                {/* TITLE */}
                <strong className="cert-title">{c.title || "No Title"}</strong>

                {/* DESCRIPTION — DI BAWAH TITLE */}
                {c.description && (
                  <p className="description">
                    {c.description}
                  </p>
                )}

                {/* RECIPIENT */}
                <p className="recipient"><b>{c.recipientName || "No Recipient"}</b></p>

                {/* ID SERTIFIKAT - DI BAWAH NAMA LENGKAP */}
                <div className="certificate-id-display">
                  <Hash size={14} />
                  <strong>ID Sertifikat: {c.certificateIdString || "No ID"}</strong>
                </div>

                <small className="issuer">{c.issuedFrom || "No Issuer"}</small><br />
                <small className="date">
                  {c.issuedAt 
                    ? new Date(Number(c.issuedAt) * 1000).toLocaleString("id-ID")
                    : "No Date"
                  }
                </small>
              </div>
            );
          })}
        </div>

        {/* DEBUG PANEL */}
        <div className="debug-panel">
          <details>
            <summary>Debug Info</summary>
            <pre>Total Certs: {certs.length}</pre>
            <pre>Filtered Certs: {filteredCerts.length}</pre>
            <pre>Network: {JSON.stringify(networkInfo, null, 2)}</pre>
            <pre>Account: {account || "Not connected"}</pre>
            <pre>Is Owner: {isOwner.toString()}</pre>
          </details>
        </div>

      </div>
    </div>
  );
}