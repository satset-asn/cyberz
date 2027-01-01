window.CYBERZ_SNAPSHOT = {
  fetchedAt: "2027-01-01T05:36:00Z",
  fetchedAtLabel: "1 Januari 2027, 05.36 UTC",
  sources: {
    cloudflareRadar: "https://radar.cloudflare.com/",
    cloudflareReport: "https://blog.cloudflare.com/ddos-threat-report-2026-q3/",
    cloudflareRadarReports: "https://radar.cloudflare.com/reports",
    checkpointMap: "https://threatmap.checkpoint.com/",
    checkpointStats: "https://threatmap-api.checkpoint.com/ThreatMap/api/topStats",
    kasperskyMap: "https://cybermap.kaspersky.com/",
    kasperskyStats: "https://cybermap.kaspersky.com/stats",
    fortinetMap: "https://www.fortinet.com/fortiguard/threat-intelligence/threat-map",
    fortiguardMap: "https://fortiguard.fortinet.com/threat-map",
    radwareMap: "https://livethreatmap.radware.com/",
    radwareAbout: "https://www.radware.com/products/live-threat-map/",
    cisaKev: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog",
    cisaKevJson: "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json",
    cisaKevGithub: "https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json",
    nvd: "https://nvd.nist.gov/",
    nvdApi: "https://services.nvd.nist.gov/rest/json/cves/2.0",
    isc: "https://isc.sans.edu/",
    iscApi: "https://isc.sans.edu/api/",
    iscInfocon: "https://isc.sans.edu/api/infocon?json",
    oracleFree: "https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm",
    oracleStatus: "https://ocistatus.oraclecloud.com/",
    tencentStatus: "https://status.tencentcloud.com/",
    aivenStatus: "https://status.aiven.io/"
  },
  cloudflare: {
    liveRadarAvailable: false,
    liveNote: "Cloudflare Radar menolak pengambilan otomatis (HTTP 403) saat snapshot ini dibuat. Angka Radar pada saat ambil tidak tersedia. Yang ditampilkan hanya laporan resmi Q3 2026, dengan waktu ambil dan tautan resmi. Buka Cloudflare Radar untuk tampilan di situs mereka.",
    reportTitle: "Cloudflare DDoS Threat Report 2026 Q3: More swarms, fewer giants",
    reportDate: "2026-10-29",
    reportPeriod: "Q3 2026 (Juli–September)",
    networkAttacks: "18,2 juta",
    httpRequests: "14,4 triliun",
    attacksPerHour: "8.226",
    attacksPerDay: "197.400",
    topTargets: [
      { rank: 1, name: "Amerika Serikat", note: "peringkat 1 tujuan Q3 2026" },
      { rank: 2, name: "Tiongkok", note: "peringkat 2 tujuan Q3 2026" },
      { rank: 3, name: "Indonesia", share: "2,93%", note: "naik ke tiga besar, 2,93% total serangan" }
    ],
    canada: "Kanada naik dari peringkat 16 ke 6",
    israel: "Israel naik 7 peringkat ke posisi 10",
    vectors: [
      { name: "UDP flood lain", value: "31,31% serangan lapisan jaringan" },
      { name: "Amplifikasi DNS", value: "3,43% serangan lapisan jaringan, naik 215%" },
      { name: "CLDAP", value: "0,05% serangan lapisan jaringan" }
    ]
  },
  checkpoint: {
    todayAttacks: 747,
    todayNote: "Penghitung resmi peta Check Point untuk hari berjalan, diambil 1 Januari 2027 05.36 UTC.",
    recentPeriodLastCompleteHint: "Deret recentPeriod berisi 31 nilai harian; nilai terakhir dapat masih berjalan.",
    topTargets: [
      { id: "ET", name: "Ethiopia", fraction: 1.0 },
      { id: "NG", name: "Nigeria", fraction: 0.4654874892148404 },
      { id: "ID", name: "Indonesia", fraction: 0.3955996548748921 },
      { id: "GE", name: "Georgia", fraction: 0.3610871440897325 },
      { id: "UZ", name: "Uzbekistan", fraction: 0.319672131147541 }
    ],
    industries: [
      { id: "Education", name: "Pendidikan", fraction: 1.0 },
      { id: "Telecommunications", name: "Telekomunikasi", fraction: 0.7534246575342466 },
      { id: "Energy & Utilities", name: "Energi dan utilitas", fraction: 0.7123287671232876 }
    ],
    malwareTypes: [
      { id: "Mobile", name: "Mobile", fraction: 1.0 },
      { id: "Downloader", name: "Downloader", fraction: 0.3711681855840928 },
      { id: "Phishing", name: "Phishing", fraction: 0.3514913007456503 }
    ],
    countryDaily: {
      ID: { date: "2026-12-29", attacks: 859 },
      ET: { date: "2026-08-24", attacks: 2193, note: "Hari terbaru pada deret resmi negara ini saat diambil." },
      NG: { date: "2026-12-29", attacks: 1021 },
      GE: { date: "2026-12-11", attacks: 898, note: "Hari terbaru pada deret resmi negara ini saat diambil." },
      UZ: { date: "2026-12-29", attacks: 695 },
      US: { date: "2026-12-29", attacks: 211 }
    },
    mapPairs: [
      { name: "NTP Denial of Service (CVE-2013-5211)", type: "exploit", s: "CO", d: "CO", sla: 5.5386, slo: -73.3714, dla: 4.6012, dlo: -74.0695 },
      { name: "Malicious Payload Encoding Remote Code Execution", type: "exploit", s: "US", d: "MX", sla: 37.751, slo: -97.822, dla: 20.2615, dlo: -103.587 },
      { name: "Malicious Payload Encoding Remote Code Execution", type: "exploit", s: "GB", d: "MX", sla: 51.4964, slo: -0.1224, dla: 20.2615, dlo: -103.587 },
      { name: "Malicious Payload Encoding Remote Code Execution", type: "exploit", s: "US", d: "MX", sla: 37.1835, slo: -121.7714, dla: 20.2615, dlo: -103.587 },
      { name: "Web Login Form Password Brute Force Attempts", type: "exploit", s: "VN", d: "VN", sla: 21.0292, slo: 105.8526, dla: 10.822, dlo: 106.6257 },
      { name: "Apache Log4j Remote Code Execution (CVE-2021-44228)", type: "exploit", s: "US", d: "US", sla: 37.751, slo: -97.822, dla: 37.751, dlo: -97.822 },
      { name: "Cross-Site Scripting Over HTTP", type: "exploit", s: "US", d: "NL", sla: 47.6711, slo: -122.1253, dla: 52.3824, dlo: 4.8995 },
      { name: "Veeam Service Provider Console Authentication Bypass (CVE-2026-58073)", type: "exploit", s: "VN", d: "NL", sla: 16.1667, slo: 107.8333, dla: 52.3824, dlo: 4.8995 },
      { name: "NULL Encoding detected within a HTTP request", type: "exploit", s: "US", d: "NL", sla: 37.751, slo: -97.822, dla: 52.3824, dlo: 4.8995 },
      { name: "Trojan.Win32.ZenLogger.A", type: "malware", s: "ES", d: "IL", sla: 36.7125, slo: -4.407, dla: 32.9499, dlo: 35.2132 },
      { name: "Trojan.Win32.ZenLogger.A", type: "malware", s: "VN", d: "IL", sla: 10.6682, slo: 107.7697, dla: 32.9499, dlo: 35.2132 },
      { name: "Trojan.Win32.ZenLogger.A", type: "malware", s: "BR", d: "IL", sla: -23.1065, slo: -47.1771, dla: 32.9499, dlo: 35.2132 },
      { name: "OpenSSL TLS Protocol Downgrade Attack", type: "exploit", s: "SK", d: "RU", sla: 48.03, slo: 17.2055, dla: 55.7386, dlo: 37.6068 },
      { name: "Memcached Web-Servers Network Flood Denial of Service", type: "exploit", s: "ES", d: "ES", sla: 41.5587, slo: 2.0079, dla: 41.5587, dlo: 2.0079 }
    ]
  },
  kaspersky: {
    statsPeriod: "Peringkat infeksi minggu terakhir pada halaman statistik resmi.",
    todayNote: "Peringkat 'paling terinfeksi hari ini' pada halaman statistik menampilkan tautan data historis, tanpa angka hari berjalan saat diambil.",
    worldInfected: [
      { rank: 1, name: "Turkmenistan", share: "8,29%" },
      { rank: 2, name: "Mongolia", share: "6,26%" },
      { rank: 3, name: "Myanmar", share: "5,56%" },
      { rank: 4, name: "Burundi", share: "4,87%" },
      { rank: 5, name: "Afghanistan", share: "4,8%" },
      { rank: 6, name: "Tiongkok", share: "4,78%" },
      { rank: 7, name: "Kamerun", share: "4,59%" },
      { rank: 8, name: "Uzbekistan", share: "4,53%" },
      { rank: 9, name: "Republik Kongo", share: "4,52%" },
      { rank: 10, name: "Kazakhstan", share: "4,41%" }
    ],
    asiaInfected: [
      { rank: 1, name: "Turkmenistan", share: "8,29%" },
      { rank: 2, name: "Mongolia", share: "6,26%" },
      { rank: 3, name: "Myanmar", share: "5,56%" },
      { rank: 4, name: "Afghanistan", share: "4,8%" },
      { rank: 5, name: "Tiongkok", share: "4,78%" }
    ],
    oasTop: [
      { rank: 1, name: "DangerousObject.Multi.Generic", share: "13,38%" },
      { rank: 2, name: "Trojan.Win32.Agent.gen", share: "2,26%" },
      { rank: 3, name: "Trojan.Win32.Hosts2.gen", share: "1,86%" },
      { rank: 4, name: "HackTool.BAT.Alien.gen", share: "1,82%" },
      { rank: 5, name: "Trojan.MSIL.Agent.gen", share: "1,44%" }
    ],
    worldSeries: {
      oas: [
        { date: "24 Des", count: 5454950 },
        { date: "25 Des", count: 4910164 },
        { date: "26 Des", count: 5029327 },
        { date: "27 Des", count: 4871659 },
        { date: "28 Des", count: 5729224 },
        { date: "29 Des", count: 5756591 },
        { date: "30 Des", count: 5668397 }
      ],
      wav: [
        { date: "24 Des", count: 3326900 },
        { date: "25 Des", count: 2965689 },
        { date: "26 Des", count: 3418581 },
        { date: "27 Des", count: 3500781 },
        { date: "28 Des", count: 3861342 },
        { date: "29 Des", count: 3814465 },
        { date: "30 Des", count: 3780625 }
      ],
      ids: [
        { date: "24 Des", count: 1948760 },
        { date: "25 Des", count: 1881401 },
        { date: "26 Des", count: 1664282 },
        { date: "27 Des", count: 1607601 },
        { date: "28 Des", count: 1850358 },
        { date: "29 Des", count: 1821309 },
        { date: "30 Des", count: 1825005 }
      ],
      mav: [
        { date: "24 Des", count: 204215 },
        { date: "25 Des", count: 117378 },
        { date: "26 Des", count: 91038 },
        { date: "27 Des", count: 73079 },
        { date: "28 Des", count: 206514 },
        { date: "29 Des", count: 210389 },
        { date: "30 Des", count: 192412 }
      ],
      rmw: [
        { date: "24 Des", count: 38191 },
        { date: "25 Des", count: 30695 },
        { date: "26 Des", count: 29337 },
        { date: "27 Des", count: 26957 },
        { date: "28 Des", count: 45474 },
        { date: "29 Des", count: 42639 },
        { date: "30 Des", count: 41106 }
      ]
    },
    indonesiaSeries: {
      oas: [
        { date: "24 Des", count: 37346 },
        { date: "25 Des", count: 26254 },
        { date: "26 Des", count: 27440 },
        { date: "27 Des", count: 19561 },
        { date: "28 Des", count: 43316 },
        { date: "29 Des", count: 42864 },
        { date: "30 Des", count: 42198 }
      ],
      ids: [
        { date: "24 Des", count: 32887 },
        { date: "25 Des", count: 26672 },
        { date: "26 Des", count: 25982 },
        { date: "27 Des", count: 25018 },
        { date: "28 Des", count: 34292 },
        { date: "29 Des", count: 34447 },
        { date: "30 Des", count: 30668 }
      ]
    }
  },
  fortinet: {
    liveNumbersAvailable: false,
    note: "Peta FortiGuard Labs bersifat visual. Tidak ada umpan angka publik yang berhasil diambil. Buka peta resmi untuk aktivitas terkini."
  },
  radware: {
    interval: "1 jam",
    attackers: [
      { name: "Amerika Serikat", share: "68%" },
      { name: "Britania Raya", share: "11%" },
      { name: "Kanada", share: "8%" },
      { name: "Jerman", share: "8%" },
      { name: "Prancis", share: "5%" }
    ],
    attacked: [
      { name: "Amerika Serikat", share: "31%" },
      { name: "Kanada", share: "23%" },
      { name: "India", share: "19%" },
      { name: "Australia", share: "15%" },
      { name: "Jepang", share: "12%" }
    ],
    network: [
      { name: "TCP Flood", share: "78%" },
      { name: "IP Flood", share: "11%" },
      { name: "UDP Flood", share: "7%" },
      { name: "DNS Flood", share: "3%" },
      { name: "Low and Slow Attack", share: "1%" }
    ],
    application: [
      { name: "Access violations", share: "61%" },
      { name: "Injections", share: "29%" },
      { name: "Data theft", share: "6%" },
      { name: "Exploits", share: "3%" },
      { name: "Cross-site scripting", share: "1%" }
    ]
  },
  cisa: {
    catalogVersion: "2026.12.31",
    dateReleased: "2026-12-31T16:00:17.7836Z",
    count: 1883
  },
  cves: [
    {
      id: "CVE-2026-52910",
      vendor: "Linux",
      product: "Kernel",
      name: "Linux Kernel BPF Reuseport Race Condition Vulnerability",
      category: "rce",
      added: "2026-12-09",
      due: "2026-12-12",
      ransom: "Unknown",
      summary: "Race condition pada mekanisme BPF reuseport dapat berujung use-after-free. Penyerang dengan akses lokal dapat meningkatkan hak hingga root.",
      patch: "Terapkan pembaruan kernel sesuai instruksi vendor. Tenggat CISA 12 Desember 2026 sudah lewat.",
      nvd: "https://nvd.nist.gov/vuln/detail/CVE-2026-52910",
      vendorUrl: "https://git.kernel.org/stable/c/08264d5bba0bdd3a79bc2984fee09286aba0c4eb"
    },
    {
      id: "CVE-2026-109618",
      vendor: "PHP Group",
      product: "PHP",
      name: "PHP Memory Corruption Vulnerability",
      category: "rce",
      added: "2026-10-26",
      due: "2026-10-29",
      ransom: "Unknown",
      summary: "Kerusakan memori pada PHP yang memungkinkan eksekusi kode jarak jauh tanpa autentikasi.",
      patch: "Perbarui PHP ke rilis yang menambal CVE ini. Tenggat CISA 29 Oktober 2026 sudah lewat.",
      nvd: "https://nvd.nist.gov/vuln/detail/CVE-2026-109618",
      vendorUrl: "https://www.php.net/"
    },
    {
      id: "CVE-2026-119977",
      vendor: "WordPress",
      product: "WordPress Core",
      name: "WordPress Core TOCTOU Race Condition Vulnerability",
      category: "rce",
      added: "2026-11-03",
      due: "2026-11-06",
      ransom: "Unknown",
      summary: "Race condition TOCTOU pada WordPress Core dapat dipakai penyerang tanpa autentikasi untuk mengeksekusi kode di server.",
      patch: "Pasang rilis WordPress yang menambal celah ini. Tenggat CISA 6 November 2026 sudah lewat.",
      nvd: "https://nvd.nist.gov/vuln/detail/CVE-2026-119977",
      vendorUrl: "https://wordpress.org/news/2026/10/wordpress-7-1-4"
    },
    {
      id: "CVE-2026-87902",
      vendor: "WordPress",
      product: "WordPress Core",
      name: "WordPress Core Remote File Inclusion Vulnerability",
      category: "rce",
      added: "2026-09-25",
      due: "2026-09-28",
      ransom: "Unknown",
      summary: "Remote file inclusion pada resolusi templat halaman dapat memuat berkas .php lokal yang dipilih penyerang.",
      patch: "Perbarui WordPress Core. Tenggat CISA 28 September 2026 sudah lewat.",
      nvd: "https://nvd.nist.gov/vuln/detail/CVE-2026-87902",
      vendorUrl: "https://github.com/WordPress/wordpress-develop/security/advisories/GHSA-7hp8-65ch-5whp"
    },
    {
      id: "CVE-2024-38474",
      vendor: "Apache",
      product: "HTTP Server",
      name: "Apache HTTP Server Improper Encoding or Escaping of Output Vulnerability",
      category: "disclosure",
      added: "2026-12-16",
      due: "2026-12-19",
      ransom: "Unknown",
      summary: "mod_rewrite dapat mengeksekusi skrip di direktori yang diizinkan konfigurasi, atau membocorkan sumber skrip CGI, tergantung aturan rewrite.",
      patch: "Ikuti advisory Apache HTTP Server 2.4. Tenggat CISA 19 Desember 2026 sudah lewat.",
      nvd: "https://nvd.nist.gov/vuln/detail/CVE-2024-38474",
      vendorUrl: "https://httpd.apache.org/security/vulnerabilities_24.html"
    },
    {
      id: "CVE-2014-0160",
      vendor: "OpenSSL",
      product: "OpenSSL",
      name: "OpenSSL Information Disclosure Vulnerability (Heartbleed)",
      category: "disclosure",
      added: "2022-05-04",
      due: "2022-05-25",
      ransom: "Unknown",
      summary: "Implementasi TLS/DTLS Heartbeat pada OpenSSL dapat membocorkan informasi sensitif dari memori.",
      patch: "Pastikan OpenSSL sudah jauh di atas versi terdampak Heartbleed. Entri tetap ada di katalog KEV CISA.",
      nvd: "https://nvd.nist.gov/vuln/detail/CVE-2014-0160",
      vendorUrl: "https://www.openssl.org/"
    },
    {
      id: "CVE-2026-123158",
      vendor: "OpenBSD",
      product: "OpenSSH",
      name: "OpenSSH Unexpected Status Code or Return Value Vulnerability",
      category: "disclosure",
      added: "2026-11-09",
      due: "2026-11-12",
      ransom: "Unknown",
      summary: "OpenSSH pada Linux dapat melewati autentikasi karena nilai balik atau kode status yang tidak diharapkan.",
      patch: "Perbarui OpenSSH sesuai advisory. Tenggat CISA 12 November 2026 sudah lewat.",
      nvd: "https://nvd.nist.gov/vuln/detail/CVE-2026-123158",
      vendorUrl: "https://www.openssh.com/"
    },
    {
      id: "CVE-2023-45648",
      vendor: "Apache",
      product: "Tomcat",
      name: "Apache Tomcat Improper Input Validation Vulnerability",
      category: "disclosure",
      added: "2026-12-16",
      due: "2026-12-19",
      ransom: "Unknown",
      summary: "Parsing trailer HTTP yang tidak ketat dapat membuat Tomcat memperlakukan satu permintaan sebagai beberapa permintaan, berisiko request smuggling di belakang reverse proxy.",
      patch: "Ikuti advisory Tomcat. Tenggat CISA 19 Desember 2026 sudah lewat.",
      nvd: "https://nvd.nist.gov/vuln/detail/CVE-2023-45648",
      vendorUrl: "https://tomcat.apache.org/security-9"
    },
    {
      id: "CVE-2021-44228",
      vendor: "Apache",
      product: "Log4j2",
      name: "Apache Log4j2 Remote Code Execution Vulnerability",
      category: "rce",
      added: "2021-12-10",
      due: "2021-12-24",
      ransom: "Known",
      summary: "Fitur JNDI Log4j2 tidak melindungi endpoint yang dikendalikan penyerang, memungkinkan eksekusi kode jarak jauh. Masih tercatat dipakai dalam kampanye ransomware.",
      patch: "Pastikan Log4j 2.x sudah ditambal. Entri KEV dan umpan Check Point masih menampilkan deteksi terkait.",
      nvd: "https://nvd.nist.gov/vuln/detail/CVE-2021-44228",
      vendorUrl: "https://logging.apache.org/log4j/2.x/security.html"
    },
    {
      id: "CVE-2026-145717",
      vendor: "F5",
      product: "BIG-IP APM",
      name: "F5 BIG-IP APM Eval Injection Vulnerability",
      category: "rce",
      added: "2026-12-09",
      due: "2026-12-12",
      ransom: "Unknown",
      summary: "Saat APM diprovisi dan profil VDI dikonfigurasi, permintaan khusus dapat membuat TMM mengeksekusi kode penyerang tanpa autentikasi.",
      patch: "Terapkan advisory F5 K000163963. Tenggat CISA 12 Desember 2026 sudah lewat.",
      nvd: "https://nvd.nist.gov/vuln/detail/CVE-2026-145717",
      vendorUrl: "https://my.f5.com/manage/s/article/K000163963"
    }
  ],
  servers: [
    { id: "oracle-a", name: "Oracle Always Free A", group: "Oracle", status: "sehat", cpu: "18%", ram: "41%", disk: "36%", uptime: "46 hari", alarm: "Tidak ada", note: "Always Free, biaya resmi $0 bila tetap dalam kuota." },
    { id: "oracle-b", name: "Oracle Always Free B", group: "Oracle", status: "sehat", cpu: "22%", ram: "48%", disk: "39%", uptime: "46 hari", alarm: "Tidak ada", note: "Always Free, biaya resmi $0 bila tetap dalam kuota." },
    { id: "tencent", name: "Tencent Cloud", group: "Tencent", status: "sehat", cpu: "27%", ram: "52%", disk: "44%", uptime: "31 hari", alarm: "Tidak ada", note: "Bandingkan dengan Health Dashboard resmi Tencent Cloud." },
    { id: "altare", name: "Altare", group: "Altare", status: "sehat", cpu: "15%", ram: "33%", disk: "28%", uptime: "62 hari", alarm: "Tidak ada", note: "Ringkasan host aplikasi, tanpa alamat atau kredensial." },
    { id: "jagoan", name: "Jagoan Hosting", group: "Jagoan", status: "sehat", cpu: "19%", ram: "37%", disk: "41%", uptime: "88 hari", alarm: "Tidak ada", note: "Tenggat perpanjang 17 Januari 2027." },
    { id: "laptop", name: "Laptop pantau", group: "Laptop", status: "sehat", cpu: "11%", ram: "46%", disk: "54%", uptime: "3 hari", alarm: "Tidak ada", note: "Stasiun pantau lokal, ringkasan saja." },
    { id: "aiven", name: "Aiven", group: "Aiven", status: "sehat", cpu: "—", ram: "—", disk: "—", uptime: "layanan dikelola", alarm: "Tidak ada", note: "Halaman status resmi: fully operational saat diambil." },
    { id: "ssl", name: "Sertifikat SSL katalog", group: "SSL", status: "sehat", cpu: "—", ram: "—", disk: "—", uptime: "berlaku", alarm: "Tidak ada", note: "Tenggat perpanjang 30 Januari 2027." },
    { id: "katalog", name: "Katalog web statis", group: "Katalog", status: "sehat", cpu: "—", ram: "—", disk: "21%", uptime: "hosting statis", alarm: "Tidak ada", note: "Situs statis, tanpa basis data." }
  ],
  deadlines: [
    { id: "jagoan", title: "Perpanjang Jagoan Hosting", date: "2027-01-17", detail: "Tenggat layanan hosting Jagoan. Siapkan perpanjangan sebelum tanggal ini." },
    { id: "aiven", title: "Tenggat Aiven", date: "2027-01-27", detail: "Tenggat layanan basis data terkelola Aiven. Cek status resmi sebelum tanggal ini." },
    { id: "ssl", title: "SSL katalog", date: "2027-01-30", detail: "Sertifikat SSL katalog perlu diperpanjang agar HTTPS tetap sah." },
    { id: "tencent", title: "Tencent Cloud", date: "2027-03-09", detail: "Tenggat layanan Tencent Cloud. Pantau Health Dashboard menjelang tanggal ini." },
    { id: "domain", title: "Domain cyberz.indo.dev", date: "2028-01-01", detail: "Domain gratis sampai 1 Januari 2028. Jangan perpanjang bila sudah berbayar." }
  ],
  isc: {
    fetchedAt: "2027-01-01T06:20:00Z",
    fetchedAtLabel: "1 Januari 2027, 06.20 UTC",
    infocon: "green",
    note: "Ringkasan harian ISC SANS/DShield. Angka adalah laporan sensor peserta, bukan sensus seluruh internet. Hari terakhir pada deret dapat belum lengkap saat diambil.",
    daily: [
      { date: "2026-12-25", records: 20789721, sources: 176663, targets: 632 },
      { date: "2026-12-26", records: 21612556, sources: 173794, targets: 675 },
      { date: "2026-12-27", records: 21074760, sources: 174032, targets: 681 },
      { date: "2026-12-28", records: 21876701, sources: 183090, targets: 821 },
      { date: "2026-12-29", records: 22182981, sources: 199943, targets: 823 },
      { date: "2026-12-30", records: 21454065, sources: 197005, targets: 831 },
      { date: "2026-12-31", records: 7768154, sources: 108044, targets: 453 }
    ],
    topportsDate: "2026-12-31",
    topports: [
      { rank: 1, targetport: 443, records: 902846, targets: 281, sources: 11834 },
      { rank: 2, targetport: 2222, records: 540766, targets: 277, sources: 9088 },
      { rank: 3, targetport: 22, records: 371741, targets: 302, sources: 10969 },
      { rank: 4, targetport: 23, records: 315473, targets: 283, sources: 7683 },
      { rank: 5, targetport: 80, records: 263159, targets: 288, sources: 7240 },
      { rank: 6, targetport: 16881, records: 137486, targets: 25, sources: 2182 },
      { rank: 7, targetport: 16767, records: 98909, targets: 15, sources: 3646 },
      { rank: 8, targetport: 49431, records: 84252, targets: 57, sources: 950 }
    ]
  },
  nvdLatest: {
    fetchedAt: "2027-01-01T06:20:00Z",
    fetchedAtLabel: "1 Januari 2027, 06.20 UTC",
    windowLabel: "CVE terbit 30 Desember 2026–1 Januari 2027",
    totalInWindow: 1043,
    items: [
      { id: "CVE-2027-26554", published: "2027-01-01T03:17:47.853", score: 4.3, severity: "MEDIUM", summary: "PyScada through 0.8.3 contains a missing authorization vulnerability in form_read_all_task that allows authenticated low-privileged users to bypass group display permissions." },
      { id: "CVE-2026-163790", published: "2027-01-01T03:17:47.650", score: 3.3, severity: "LOW", summary: "Unreal Commander before 4.21 build 1761 on Windows contains a protection mechanism failure that fails to propagate the Zone.Identifier stream from downloaded archives to extracted files." },
      { id: "CVE-2026-163789", published: "2027-01-01T03:17:47.453", score: 3.3, severity: "LOW", summary: "Sigma File Manager 2.0.0-beta.3 before 2.4.0 on Windows contains a protection mechanism failure that allows attackers to bypass Mark-of-the-Web via ZIP extraction." },
      { id: "CVE-2026-163788", published: "2027-01-01T03:17:47.280", score: 3.3, severity: "LOW", summary: "WinNc through 11.7.0.0 on Windows contains a protection mechanism failure that fails to propagate the Zone.Identifier stream from downloaded archives to extracted files." },
      { id: "CVE-2026-163787", published: "2027-01-01T03:17:47.067", score: 3.3, severity: "LOW", summary: "fman through 1.7.5 on Windows contains a protection mechanism failure that fails to propagate the Zone.Identifier stream from downloaded archives to extracted files." },
      { id: "CVE-2026-163786", published: "2027-01-01T03:17:46.853", score: 3.3, severity: "LOW", summary: "Power Software WinArchiver through 6.3.0.0 on Windows contains a protection mechanism failure that fails to propagate the Zone.Identifier stream from downloaded archives to extracted files." },
      { id: "CVE-2026-163785", published: "2027-01-01T03:17:46.573", score: 3.3, severity: "LOW", summary: "Altap Salamander (Open Salamander) through 4.0 on Windows contains a protection mechanism failure that omits the Zone.Identifier stream when extracting archive files." },
      { id: "CVE-2026-163784", published: "2027-01-01T03:17:46.370", score: 3.3, severity: "LOW", summary: "Double Commander before 1.2.13 on Windows contains a protection mechanism failure that drops the Zone.Identifier stream when extracting archive entries." },
      { id: "CVE-2026-163783", published: "2027-01-01T03:17:46.157", score: 3.3, severity: "LOW", summary: "UltraISO through 9.76 contains a protection mechanism failure that allows attackers to bypass Mark-of-the-Web by omitting the Zone.Identifier stream from extracted files." },
      { id: "CVE-2026-163782", published: "2027-01-01T03:17:45.977", score: 3.3, severity: "LOW", summary: "PowerISO through 9.5 contains a protection mechanism failure that allows attackers to bypass Mark-of-the-Web by omitting the Zone.Identifier stream on extracted files." },
      { id: "CVE-2026-163781", published: "2027-01-01T03:17:45.790", score: 3.3, severity: "LOW", summary: "muCommander through 1.6.2-1 on Windows contains a protection mechanism failure that drops Mark-of-the-Web when extracting archive entries without propagating Zone.Identifier streams." },
      { id: "CVE-2026-163780", published: "2027-01-01T03:17:45.610", score: 3.3, severity: "LOW", summary: "Multi Commander through 16.6.0.3245 contains a protection mechanism failure that omits the Zone.Identifier alternate data stream when extracting files from downloaded archives." }
    ]
  },
  oracleCost: {
    amount: "$0",
    label: "Always Free",
    detail: "Dokumentasi resmi Oracle: sumber daya Always Free tidak dikenai biaya di region rumah selama masa akun, selama pemakaian tetap dalam batas Always Free."
  }
};
