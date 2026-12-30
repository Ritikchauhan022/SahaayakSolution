import React, { useEffect, useMemo, useState } from "react";
import  "./App.css";
import { useParams, useSearchParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaPhone,
  FaEnvelope,
  FaSearch,
  FaMapMarkerAlt,
  FaStar,
  FaDollarSign,
  FaClock,
  FaLock,
  FaEye,
  FaUser,
  FaRupeeSign
} from "react-icons/fa";
import { getAvatarColor } from "./AvatarColor";
// import { data } from "react-router-dom";

const formatCurrency = (amount = 0) => {
    if (!amount) return "0";

    // Agar string mein pehle se '/month', '/mo', '₹' etc hai toh use saaf karo
    const stringAmount = String(amount);

    // Sirf number nikaal lo (Commas, /month, spaces, ₹ sab hategi)
    const cleanAmount = stringAmount.replace(/[^0-9.]/g, '');
    const numericAmount = Number(cleanAmount);

    // Agar pure number mil gaya toh stylish format (e.g. 22,000) banaya
    if (!isNaN(numericAmount) && cleanAmount !== '') {
        return numericAmount.toLocaleString("en-IN");
    }
    return amount;
    };
    

const getInitials = (name) => {
    if (!name) return "BP"; // Bakery Professional default
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase(); // Pehla aur Dusra letter (RC)
    }
    return parts[0].substring(0, 1).toUpperCase(); // Agar sirf ek hi naam hai toh pehle do letter
    };

const AvailableProfessionals = ({
  professionals: externalProfessionals = null,
  onBack = () => {}, // onBack Prop abhi bhi chiye
//   onViewDetails = () => {},
  onUnlockContact = () => {},
 unlockedChefs: externalUnlocked = [],
  currentChefId = null,
}) => {
  // Sabse upar search state ke paas ye line add karo
  // Ye state un IDs ko track karegi jinki images load nahi ho payi
  const [failedImages, setFailedImages] = useState(new Set());


 //  useParams ka use krke URL se viewerType pda
const { viewerType: urlViewerType } = useParams();
const viewerType = urlViewerType || "owner";

// 1. URL query params se payment status aur unlocked chefId padhna
const [searchParams] = useSearchParams();
const paymentStatus = searchParams.get("payment");
const unlockedChefIdFromUrl = searchParams.get("chefId");
const [highlightedChefId, setHighlightedChefId] = useState(null);

//  Dummy Data Hata Diya aur Fallback Array [] laga diya mene
    const professionals = externalProfessionals || [];

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedRole, setSelectedRole] = useState("all");
    const [selectedExperience, setSelectedExperience] = useState("all");
    const [selectedLocation, setSelectedLocation] = useState("all");

    // Purana wala hatao aur sirf ye likho:
    const unlockedContacts = externalUnlocked || [];

    // Purana useMemo wala roles hata do aur ye likho:
    const roles = ["all", "Chef", "Helper"];

    // Purana useMemo wala experience hata do aur ye likho:
    const experience = ["all", "Fresher", "0-1 years", "2-3 years", "4+ years"];

    const locations = useMemo(() => {
        // professionals array check taaki map crash na ho
        const setL = new Set(professionals.map((p) => p.location).filter(Boolean));
        return ["all", ...Array.from(setL)];
    }, [professionals]);

    
    // सिर्फ उन्हें दिखाओ जिनका isAvailable true है (Real data के लिए)
    // या lookingForWork true है (Dummy data के लिए)
    // 1. FILTER LOGIC FIX (CHANGE HERE)
    const activeProfessionals = professionals.filter(p => p.isAvailable === true || p.lookingForWork === true);
    // अब 'activeProfessionals' पर सर्च और बाकी फिल्टर लगाओ
    const filteredProfessionals =  activeProfessionals.filter((professional) => { // Pehle yahan 'professionals' tha
        // 1. Search Logic 
        const name = professional.name || "";
        const skills = Array.isArray(professional.skills) ? professional.skills : [];
        const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        skills.some((skill) => skill.toLowerCase().includes(searchTerm.toLowerCase()));
     // 2. Filter Logic
        const matchesRole = selectedRole === "all" || professional.role === selectedRole;
        // 2. EXPERIENCE FILTER SYNC
        // Strict '===' ki jagah includes use kar rahe hain taaki "4+ years" dropdown "4 years" data se match kar jaye
        const matchesExperience = 
        selectedExperience === "all" || (professional.experience && professional.experience.includes(selectedExperience.split(' ')[0]));
        const matchesLocation = selectedLocation === "all" ||  professional.location === selectedLocation;

        return matchesSearch && matchesRole && matchesExperience && matchesLocation;
    });

    // 2. Payment success hone par unlocked chef ke card par auto-scroll aur highlight
    // 2. Payment success hone par unlocked chef ke card par auto-scroll aur highlight
    useEffect(() => {
        if (paymentStatus === "success" && unlockedChefIdFromUrl) {
            const targetId = String(unlockedChefIdFromUrl).trim();
            setHighlightedChefId(targetId);

            const timer = setTimeout(() => {
                const targetEl = document.getElementById(`chef-card-${targetId}`);
                if (targetEl) {
                    targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
                }
            }, 400);

            const highlightTimer = setTimeout(() => {
                setHighlightedChefId(null);
            }, 9500);

            return () => {
                clearTimeout(timer);
                clearTimeout(highlightTimer);
            };
        }
    }, [paymentStatus, unlockedChefIdFromUrl, professionals.length]);

    const isContactUnlocked = (professionalId) => {
    if (!unlockedContacts || !Array.isArray(unlockedContacts)) return false;
    const targetId = String(professionalId).trim();

    const matched = unlockedContacts.some((item) => {
            if (!item) return false;

        // 1. Agar item object hai, toh saari possible keys check karo
        if (typeof item === 'object') {
            // Hum 'chefId' dhoondenge, agar wo nahi hai toh 'id' dhoondenge
            const idInList = (item.chefId?._id || item.chefId) || item.id || item._id;
            return idInList && String(idInList).trim() === targetId;
            
           }

            return String(item).trim() === targetId;
        });

        if (paymentStatus === "success" && unlockedChefIdFromUrl && String(unlockedChefIdFromUrl).trim() === targetId) {
            console.log("Unlock Check Debug:", {
                targetId,
                matched,
                unlockedContacts,
            });
        }

        return matched;
    };

    const isCurrentChef = (professionalId) => {
        // Sirf tab true hona chahiye jab viewerType 'chef' ho AUR ID match kare
        return viewerType === "chef" && currentChefId && String(currentChefId) === String(professionalId);
        };
    
    // OWNER → payment modal kholna hai
  const handleUnlock = (professional) => {
  console.log("Unlock clicked, opening modal:", professional);
  onUnlockContact(professional);
};


    const pageTitle = viewerType === "chef" ? "Your Profile in the Directory" : "Find Bakery Professionals";
    const pageDescription = 
    viewerType === "chef" ? "This is how bakery owners view your profile in the directory."
     : "Browse verified bakery experts in the directory. Access contact details to connect directly.";
     
// Back button ka Logic: Ab onBack handler ko viewerType Bhejna hoga
 return (
 <div className="ap-root">
    <header className="ap-header">
     <div className="ap-header-left ap-header-title-group">
    <button className="ap-back" onClick={() => onBack(viewerType)}>
    <FaArrowLeft /> Back to Dashboard
    </button>
     <h1 className="ap-page-location">{viewerType === "chef" ? "Professional Directory" : "Professional Directory"}</h1>
 </div>                    
    </header>

    <main className="ap-container">
     {/* 3. Payment success banner */}
     {paymentStatus === "success" && viewerType === "owner" && (
        <div
        style={{
            backgroundColor: "#dcfce7",
            border: "1px solid #16a34a",
            color: "#14532d",
            padding: "12px 16px",
            borderRadius: "8px",
            marginBottom: "16px",
            fontWeight: "500"
            }} >
         Payment successful! Contact details unlocked—scroll down to view or connect directly.
            </div>
         )}
    <section className="ap-top ap-top--figma">
 <div className="ap-top-left">
    <h2 className="ap-title">{pageTitle}</h2>
     <p className="ap-desc">{pageDescription}</p>

 <div className="ap-badges">
    <span className="ap-badge">{filteredProfessionals.length} professionals</span>
    {viewerType === "owner" && <span className="ap-badge outline"> {formatCurrency(1)} per contact access</span>}
    {viewerType === "chef" && <span className="ap-badge outline">View Only Directory</span>}
 </div>
 </div>

<div className="ap-top-right">
<div className="ap-search">
  <FaSearch className="ap-search-icon"/>
   <input placeholder="Search by name or skills..." value={searchTerm}
   onChange={(e) => setSearchTerm(e.target.value)}/>
</div>

<div className="ap-filters">
  <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)}>
  {roles.map((r, idx) => (
  <option value={r} key={idx}>
  {r === "all" ? "All Roles" : r}
  </option>
  ))}
  </select>

  <select value={selectedExperience} onChange={(e) => setSelectedExperience(e.target.value)}>
    {experience.map((ex, idx) => (
    <option value={ex} key={idx}>
    {ex === "all" ? "All Experience" : ex}
     </option>
     ))}
    </select>

    <select value={selectedLocation} onChange={(e) => setSelectedLocation(e.target.value)}>
     {locations.map((loc, idx) => (
                                    <option value={loc} key={idx}>
                                       {loc === "all" ? "All Locations" : loc}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </section>

                <section className="ap-list">
                    {filteredProfessionals.length === 0 ? (
                        <div className="ap-empty">
                            <FaSearch className="ap-empty-icon"/>
                            <h3>No professionals found</h3>
                            <p>Try adjusting your filters or check back later for new professionals.</p>
                        </div>
                    ) : (
                        filteredProfessionals.map((professional) => {
                            const profId = professional._id || professional.id; 
                            const unlocked = isContactUnlocked(profId);
                            const myProfile = isCurrentChef(profId);

                            // 4. Highlight check har card ke liye
                            const isHighlighted = highlightedChefId && String(profId) === String(highlightedChefId);

                            //  1. बायो को छोटा करने का लॉजिक (Max 150 characters)
                            const truncatedBio = professional.bio && professional.bio.length > 150
                            ? professional.bio.substring(0, 150) + "..."
                            : professional.bio || "No bio available."; //  Fallback bio

                            return(
                                <article id={`chef-card-${profId}`} className={`ap-card ${myProfile ? "ap-card--mine" : ""}`}
                                style={
                                    isHighlighted
                                    ?{
                                        border: "2px solid #16a34a",
                                        boxShadow: "0 0 0 4px rgba(22, 163, 74, 0.15)"
                                       }
                                     : undefined
                                }
                                key={profId}> 
                                    <div className="ap-card-left">
                                        {/* 3. AVATAR INITIAL FALLBACK (CHANGE HERE) */}
                                       {/* Mix Logic: Pravatar ko block karo AUR error ko handle karo */}
                                        {professional.avatar && 
                                        professional.avatar !== "" && 
                                        !professional.avatar.includes('pravatar.cc') && // Ye line dummy images ko rokti hai
                                        !failedImages.has(profId) ? (
                                        <img
                                         src={professional.avatar}
                                         alt={professional.name} 
                                         className="ap-avatar" 
                                         onError={(e) => {
                                        // Agar image load nahi hui, toh set mein ID daal do
                                        // Sirf ye ek line kafi hai, React baki khud sambhaal lega
                                        setFailedImages(prev => new Set(prev).add(profId));
                                          }}
                                         />
                                       ) : (
                                        <div className="ap-avatar-fallback" style={{ backgroundColor: getAvatarColor(professional.name || professional.fullName) }}>
                                            {/* Yahan RC dikhega */}
                                          {getInitials(professional.name || professional.fullName)}
                                            </div>
                                            )}

                                        <div className="ap-meta">
                                            <div className="ap-title-row">
                                                {/* 3. Name Fix: Kalyani ya jo bhi naam DB mein hai wahi dikhega */}
                                                <h3 className="ap-name">{professional.name || "Bakery Professional"}</h3>
                                                {(professional.isAvailable || professional.lookingForWork) && (
                                                    <span className="ap-pill">Active</span>
                                                )}
                                            </div>

                                            <div className="ap-sub">{professional.role || "Chef"}</div>

                                            <div className="ap-stats-grid">
                                                <div className="ap-stat">
                                                    <FaMapMarkerAlt className="icon"/>
                                                    <span className="truncate">{professional.location || "Location N/A"}</span>
                                                </div>

                                                <div className="ap-stat">
                                                    <FaStar className="icon" style={{color: '#f1c40f'}}/>
                                                    <span>{professional.rating || 4.5} rating</span>
                                                </div>

                                                <div className="ap-stat">
                                                    <FaRupeeSign className="icon"/>
                                                    {/* 4. Salary Fix: hourlyRate ko proper dikhayega */}
                                                    <span>{formatCurrency(professional.hourlyRate || 0 )}/mo (Fee)</span>
                                                </div>

                                                <div className="ap-stat">
                                                    <FaClock className="icon" />
                                                    <span>{professional.experience || "Fresh"}</span>
                                                </div>
                                            </div>

                                            <div className="ap-block">
                                                <div className="ap-block-title">Skills</div>
                                                <div className="ap-skills">
                                                    {professional.skills && professional.skills.length > 0 && professional.skills[0] !== "" ? (
                                                        professional.skills.slice(0, 4).map((s, i) => (
                                                            /* Key mein skill ka naam (s) aur index (i) dono daal diye taaki React turant update pakad le */
                                                           <span className="ap-skill" key={`${s}-${i}`}>
                                                            {s}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        /* Agar skills khali hain toh "No skills added" dikhega */
                                                        <span className="ap-skill"style={{ opacity: 0.7 }}>No skills added</span>           
                                                    )}
                                                    </div>
                                                    </div>

                                                    {/* ✅ 2. यहाँ truncatedBio का इस्तेमाल करें */}
                                                    <div className="ap-block">
                                                        <div className="ap-block-title">About</div>
                                                        <div className="ap-block-body ap-bio">{truncatedBio}</div>
                                                        </div>
                                                        </div>
                                                        </div>
                                                    
                                    <div className="ap-card-right">
                                        <div className="ap-contact-card">
                                            <div className="ap-contact-top">
                                                <FaLock className="ap-lock" />
                                                <h4>Contact Details</h4>
                                                <p className="ap-contact-sub">{myProfile ? "Your Profile (Locked for others)" : "Unlock to view contact details"}</p>
                                            </div>

                                            <div className="ap-contact-body">
                                                {/* YAHAN HAI ASLI LOGIC:
                                                - Agar 'unlocked' hai (Owner ne paise diye) -> Dikhao
                                                - Agar 'myProfile' hai (Chef khud apni profile dekh raha hai) -> Dikhao
                                                */}
                                                {(unlocked || myProfile) ? (
                                                    // myProfile ? (
                                                       <div className="ap-contact-unlocked">
                                                        <div><FaPhone className="icon" /> <strong>Phone:</strong> {professional.phone}</div>
                                                        <div><FaEnvelope className="icon" /> <strong>Email:</strong> {professional.email}</div>
                                                     </div>
                                                    ) : (
                                              <div className="ap-locked-box">
                                                <p>Phone: •••-•••-••••</p>
                                                <p>Email: •••••@••••••</p>
                                                </div>
                                                    )}
                                                    </div>
                                               
                                                <div className="ap-contact-actions">
                                                    {viewerType === "chef" ? (
                                                        // Case 1: Agar viewer CHEF hai, toh use sirf "View Only" dikhao
                                                        <button className="btn btn-outline" disabled style={{ width: '100%' }}>
                                                            {myProfile ? "Your Profile" : "View Only Mode"}
                                                        </button>
                                                    ) : unlocked ? (
                                                        //Case 2: Agar contact UNLOCKED hai, toh seedha baat karne ke raste do
                                                        <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
                                                            <a href={`tel:${professional.phone}`} className="btn btn-outline" 
                                                            style={{ flex: 1, textAlign: 'center', textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                Call Now
                                                                </a>
                                                            <a href={`mailto:${professional.email}`} className="btn btn-outline" 
                                                            style={{ flex: 1, textAlign: 'center', textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                                Email
                                                                </a>
                                                                </div>
                                                    ) : (
                                                      
                                                    // Case 3: Agar contact LOCKED hai, toh payment modal wala button dikhao
                                                        <button className="btn btn-primary" onClick={() =>  handleUnlock(professional)} style={{ width: '100%' }}>
                                                            <FaLock className="btn-icon"/>  Get Contact Details - ₹{formatCurrency(1)}
                                                        </button>
                                                    )}
                                          </div>
                                        </div>
                                    </div>
                                </article>
                            );
                        })
                    )}

                </section>
            </main>
        </div>
     );
};

export default AvailableProfessionals;