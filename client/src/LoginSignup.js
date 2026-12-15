import React, {useState} from "react";
import { FaArrowLeft, FaBuilding, FaUserTie, FaEye, FaEyeSlash, FaTimes } from "react-icons/fa";
import { useLocation, useNavigate } from 'react-router-dom';
import  "./App.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

//loginsignup ab props nhi lega, ye state ko useLocation se padega 
function LoginSignup(props){
    const { onBack, onLoginSuccess } = props; // onBack को props से निकाला
 //activeTab kebal 'login' ke liye use hoga, 'signup' per click krte hi Navigation start ho jayega 
    const [activeTab,setActiveTab] = useState("login");
    const location = useLocation();
    const navigate = useNavigate();

    const [successMessage, setSuccessMessage] = useState("");

 // userType ko state se nikalna 
 // default: 'chef' set kiya gya hai, lakin LandingPage se bheji gyi value phele apply hogi 
    const userTypeFromState = location.state?.userType || 'chef'

// Form State 
    const [loginForm, setLoginForm] = useState({
        identifier: "",
        password: "",
    });


    const [showPassword, setShowPassword] = useState(false);
    // const [showconfirmPassword, setShowConfirmPassword ] = useState(false);
    const [error, setError] = useState("");

// ---------------- FORGOT PASSWORD STATES ----------------
const [showForgotModal, setShowForgotModal] = useState(false);
// steps: 'contact' | 'otp' | 'reset'
const [fpStep, setFpStep] = useState("contact");
const [channel, setChannel] = useState("phone"); // 'phone' | 'email'
const [contactValue, setContactValue] = useState("");
const [otp, setOtp] = useState("");
const [newPassword, setNewPassword] = useState("");
const [confirmPassword, setConfirmPassword] = useState("");
const [showNewPassword, setShowNewPassword] = useState(false);
const [fpLoading, setFpLoading] = useState(false);
const [fpError, setFpError] = useState("");
const [fpInfo, setFpInfo] = useState("");

// Back button functionality 
    const handleBack = () => {
        if (onBack) {
            onBack();
        } else {
            navigate('/')
        }
    };


//  userTypeConfig ko userTypeFromState ke saat use kruga 
    const userTypeConfig = {
        owner: {
            title: "Bakery Owner",
            desc: "Discover and connect with talented bakery professionals",
            color: "#2d7dff",
            icon: <FaBuilding size={28} color="#fff"/>,
// App.js route use kiya yha ab signup click going OwnerInformation page: /ownerinfo (OwnerInformation)
            signupPath: "/ownerinfo",
        },

        chef: {
            title: "Bakery Chef",
            desc: "Connect with bakery owners and showcase your expertise",
            color: "#ff7d47",
            icon: <FaUserTie size={28} color="#fff" />,
// App.js route use kiya yha ab signup click going BasicInformation page: /basicinfo (BasicInformation)
            signupPath: "/basicinfo",
        },
    };

    const config = userTypeConfig[userTypeFromState] || userTypeConfig.chef;

    // ---------------- LOGIN SUBMIT ---------------
    // Identifier Logic->hum input field ka naam Email se badalker Email or Phone kr dege 
    const handleLogin = async (e) => {
        e.preventDefault();
        if (!loginForm.identifier || !loginForm.password) {
            return setError("Please fill all fields");
        }
        setError("");
        setSuccessMessage("");

        try{
            // बैकएंड को डेटा भेजें
            const response = await fetch(`${API_BASE_URL}/api/chef/login`, {
             method: "POST",
             headers: {"Content-Type": "application/json"},
             body: JSON.stringify({
                identifier: loginForm.identifier,
                password: loginForm.password,
                // userTypeFromState ye btata hai ki user kis page per hai chef ya owner 
                expectedRole: userTypeFromState // 'chef' ya 'owner' // jab me login kru to owner ke data se owner pe or chef ke data se chef per login 
             }),
         });

        const data = await response.json();
       if (response.ok) {
        // 1. Backend se mile user type ko pehchanein
        const userType = data.type; //Backend se 'chef' ya 'owner' aayega
        const userData = data.chef;//Hamara backend 'chef' key mein hi user bhej raha hai filhal
        // अगर लॉगिन सफल रहा
        setSuccessMessage(`Login Successful as ${userType}! Redirecting...`);
          
        const storageIdentifier = userData?.phone || userData?.email || loginForm.identifier;
        // डेटा को LocalStorage(memory) में डाल दें ताकि रिफ्रेश वाली समस्या खत्म हो जाए
        // 2. LocalStorage mein data aur TYPE save karein
       localStorage.setItem("userPhone", storageIdentifier);
       localStorage.setItem("userType", userType); // Ye line zaroori hai

        // App.js की स्टेट अपडेट करने का काम यहाँ होगा (अगर आप Props यूज़ कर रहे हैं)
        // 3. App.js ki state ko user type ke saath update karein
        if (props.onLoginSuccess) {
        props.onLoginSuccess(userData, userType);
        }
        
        // 4. 🔥 REDIRECT LOGIC FIX: Type ke hisaab se redirect karein
        setTimeout(() => {
            if (userType === 'owner') {
                navigate('/ownerdashboard'); // Owner ke liye alag page
            } else {
            navigate('/chefdashboard'); // Chef ke liye purana page
            }
        }, 1500);
       } else {
        // अगर सर्वर ने एरर दी (जैसे Wrong Password)
        setError(data.message || "Login failed");
       }
      } catch (err) {
        // अगर नेटवर्क या सर्वर बंद होने की एरर है
        console.error("Login Error:", err);
        setError("Network error! Is your server running?");
      }
    };

    // ----------------  DIRECT SIGNUP NAVIGATION ---------------
    // Sign Up tab per click krte hi ye function aagle page per bhej dega  
    const handleSignupNavigation = () => {
        setError("");
        setSuccessMessage("");
        navigate(config.signupPath, { state: { userType: userTypeFromState } });
    };

    // ---------------- FORGOT PASSWORD HANDLERS ----------------
    const openForgotModal = () => {
        setError("");
        setSuccessMessage("");
        setFpError("");
        setFpInfo("");
        setFpStep("contact");
        setChannel("phone");
        setContactValue("");
        setOtp("");
        setNewPassword("");
        setConfirmPassword("");
        setShowForgotModal(true);
    };

    const closeForgotModal = () => {
        setShowForgotModal(false);
        setFpError("");
        setFpInfo("");
        setFpLoading(false);
    };

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setFpError("");
        setFpInfo("");

        const trimmed = contactValue.trim();
        if (!trimmed) {
          return setFpError(
            channel === "email"
            ? "Please enter your registered email address."
            : "Please enter your registered phone number."
          );
        }

        if (channel === "email" && !trimmed.includes("@")) {
            return setFpError("Please enter a valid email address.");
       }

       if (channel === "phone") {
        const digitsOnly = trimmed.replace(/\D/g, "");
        if (digitsOnly.length < 10) {
            return setFpError("Please enter a valid phone number.");
        }
       }

       setFpLoading(true);
       try {
        const res = await fetch(`${API_BASE_URL}/api/auth/forgot-password/send-otp`, {
           method: "POST",
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify({
            role: userTypeFromState, // 'owner' | 'chef'
            channel, // 'phone' | 'email'
            contact: trimmed,
          }),
       });

       const data = await res.json();
       if (res.ok) {
        setFpInfo(
         data.message ||
           `OTP sent via ${channel === "email" ? "Email" : "SMS"}. Please check and enter it below.`);
        setFpStep("otp");
     } else {
       setFpError(data.message || "Could not send OTP. Please try again.");
     }
   } catch (err) {
     console.error("Send OTP Error:", err);
     setFpError("Network error while sending OTP.");
  } finally {
    setFpLoading(false);
  }
};

const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setFpError("");
    setFpInfo("");

    if (!otp.trim() || otp.trim().length < 4) {
        return setFpError("Please enter the OTP sent to you.");
    }

    setFpLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/forgot-password/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
           role: userTypeFromState,
           channel,
           contact: contactValue.trim(),
           otp: otp.trim(),
        }),
     });

     const data = await res.json();
     if (res.ok) {
        setFpInfo("OTP verified! Now set your new password.");
        setFpStep("reset");
     } else {
        setFpError(data.message || "Invalid or expired OTP.");
    }
} catch (err) {
    console.error("Verify OTP Error:", err);
    setFpError("Network error while verifying OTP.");
} finally {
    setFpLoading(false);
   }
};

const handleResetPassword = async (e) => {
    e.preventDefault();
    setFpError("");
    setFpInfo("");

    if (!newPassword || newPassword.length < 6) {
        return setFpError("Password must be at least 6 characters long.");
       }
       if (newPassword !== confirmPassword) {
        return setFpError("New password and confirm password do not match.");
       }

       setFpLoading(true);
       try {
        const res = await fetch(`${API_BASE_URL}/api/auth/forgot-password/reset`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                role: userTypeFromState,
                channel,
                contact: contactValue.trim(),
                otp: otp.trim(),
                newPassword,
            }),
        });

const data = await res.json();
if (res.ok) {
    setShowForgotModal(false);
    setError("");
    setSuccessMessage("Password updated successfully! You can now log in with your new password.");
} else {
    setFpError(data.message || "Failed to reset password.");
  }
} catch (err) {
    console.error("Reset Password Error:", err);
    setFpError("Network error while resetting password.");
} finally {
    setFpLoading(false);
  }
};


 return (
        <div className="ls-container">

             {/* === HEADER === */}
             <div className="ls-header">
                 <button className="ls-back-btn" onClick={handleBack}>
                     <FaArrowLeft /> Back
                 </button>
             </div>

              {/* === MAIN CARD === */}
              <div className="ls-box">
                 {/* USER TYPE ICON */}
                 <div className="ls-user-type-icon" style={{background: config.color}}>
                    {config.icon}
                 </div>
                 <h2 className="ls-title">{config.title}</h2>
                 <p className="ls-desc">{config.desc}</p>

                 {/* TABS */}
                 <div className="ls-tabs">
                    <button className={activeTab === "login" ? "active" : ""}
                     onClick={()=> {
                        setActiveTab("login"); 
                        setError(""); 
                        setSuccessMessage("");}}>
                        Login
                    </button>

                    <button 
                    // important: Sign Up per click krte hi Navigation function ko call krta hai
                    onClick = {handleSignupNavigation}>
                        Sign Up
                    </button>
                 </div>

                 {/* ERROR / SUCCESS BOX */}
                 {error && <div className="ls-error">{error}</div>}
                 {successMessage && <div className="ls-success">{successMessage}</div>}
                 {/* ===== SIGN IN FORM ===== */}
                 {activeTab === "login" && (
                    <form className="ls-form" onSubmit={handleLogin}>
                        <label>Email or Phone Number</label>
                        <input
                        type="text" // 'email' की जगह 'text' करें ताकि फोन नंबर भी डल सके
                        placeholder="Enter your email or phone"
                         value= {loginForm.identifier || ""} // यहाँ || "" जोड़ें
                         onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value})}
                         />
                          <label>Password</label>     
                          <div className="ls-password-box">
                            <input
                              type={showPassword ? "text" : "password"}
                              placeholder="Enter your password"
                              value={loginForm.password || ""} // यहाँ || "" जोड़ें
                              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value})}
                              autoComplete="current-password"/>
                            <span onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </span>
                        </div>    

                        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "12px" }}>
                            <button
                            type="button"
                            onClick={openForgotModal}
                            style={{
                                background: "none",
                                border: "none",
                                color: config.color,
                                fontWeight: 600,
                                cursor: "pointer",
                                padding: 0,
                                fontSize: "0.9rem",
                            }}
                            >
                                Forgot Password?
                            </button>
                        </div>
                        <button className="ls-submit-btn">Login</button>           
                    </form>
                 )}  
              </div>

              {/* === FORGOT PASSWORD MODAL === */}
              {showForgotModal && (
                <div
                  style={{
                    position: "fixed",
                    inset: 0,
                    background: "rgba(0,0,0,0.55)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 999,
                    padding: "16px",
                  }}
                >
                  <div
                    style={{
                        background: "#fff",
                        borderRadius: "12px",
                        width: "100%",
                        maxWidth: "420px",
                        padding: "24px",
                        position: "relative",
                        boxShadow: "0 12px 30px rgba(0,0,0,0.2)",
                    }}
                  >
                    <button
                      type="button"
                      onClick={closeForgotModal}
                      aria-label="Close"
                      style={{
                        position: "absolute",
                        top: "14px",
                        right: "14px",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        fontSize: "1.1rem",
                        color: "#555",
                      }}
                    >
                        <FaTimes />
                 </button>

                 <h3 style={{ marginTop: 0, marginBottom: "6px" }}>
                    Reset {config.title} Password
                 </h3>
                 <p style={{ fontSize: "0.88rem", color: "#555", marginTop: 0, marginBottom: "14px" }}>
                    Please select the same <strong>Phone Number</strong> or <strong>Email</strong> that you used
                    when creating your profile.
                  </p>

                  {fpError && (
                    <div className="ls-error" style={{ marginBottom: "12px" }}>
                        {fpError}
                    </div>
                  )}
                  {fpInfo && (
                    <div className="ls-success" style={{ marginBottom: "12px" }}>
                        {fpInfo}
                    </div>
                  )}

                  {fpStep === "contact" && (
                    <form onSubmit={handleSendOtp} className="ls-form">
                        <label style={{ marginBottom: "6px" }}>Receive OTP via</label>
                       <div style={{ display: "flex", gap: "10px", marginBottom: "14px" }}>
                        <button
                           type="button"
                           onClick={() => {
                            setChannel("phone");
                            setFpError("");
                           }}
                           style={{
                            flex: 1,
                            padding: "10px",
                            borderRadius: "8px",
                            border: channel === "phone" ? `2px solid ${config.color}` : "1px solid #ccc",
                            background: channel === "phone" ? "#f4f8ff" : "#fff",
                            fontWeight: 600,
                            cursor: "pointer",
                           }}
                        >
                            Phone (SMS)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setChannel("email");
                            setFpError("");
                          }}
                           style={{
                            flex: 1,
                            padding: "10px",
                            borderRadius: "8px",
                            border: channel === "email" ? `2px solid ${config.color}` : "1px solid #ccc",
                            background: channel === "email" ? "#f4f8ff" : "#fff",
                            fontWeight: 600,
                            cursor: "pointer",
                           }}
                        >
                            Email
                        </button>
                      </div>

                     <label>
                        {channel === "email" ? "Registered Email Address" : "Registered Phone Number"}
                     </label>
                     <input
                       type={channel === "email" ? "email" : "tel"}
                       placeholder={
                        channel === "email"
                        ? "Enter your registered email"
                        : "Enter your registered phone number"
                     }
                     value={contactValue}
                     onChange={(e) => setContactValue(e.target.value)}
                 />
                 <button type="submit" className="ls-submit-btn" disabled={fpLoading}>
                    {fpLoading ? "Sending OTP..." : "Send OTP"}
                 </button>
             </form>
         )}

          {fpStep === "otp" && (
            <form onSubmit={handleVerifyOtp} className="ls-form">
                <label>Enter 6-Digit OTP</label>
                <input
                   type="text"
                   maxLength={6}
                   placeholder="Enter OTP"
                   value={otp}
                   onChange={(e) => setOtp(e.target.value)}
                />

                <button type="submit" className="ls-submit-btn" disabled={fpLoading}>
                    {fpLoading ? "Verifying..." : "Verify OTP"}
                </button>

                <button
                   type="button"
                   onClick={() => {
                    setFpStep("contact");
                    setFpError("");
                    setFpInfo("");
                  }}
                  style={{
                    marginTop: "10px",
                    width: "100%",
                    background: "transparent",
                    border: "none",
                    color: "#555",
                    cursor: "pointer",
                    textDecoration: "underline",
                  }}
                >
                  Change Email / Phone or Option
                </button>
            </form>
          )}

           {fpStep === "reset" && (
            <form onSubmit={handleResetPassword} className="ls-form">
                <label>New Password (min 6 characters)</label>
                <div className="ls-password-box">
                    <input
                       type={showNewPassword ? "text" : "password"}
                       placeholder="Enter new password"
                       value={newPassword}
                       onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <span onClick={() => setShowNewPassword(!showNewPassword)}>
                        {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                    </span>
                </div>

                <label>Confirm New Password</label>
                <input
                   type="password"
                   placeholder="Re-enter new password"
                   value={confirmPassword}
                   onChange={(e) => setConfirmPassword(e.target.value)}
                 />

                 <button type="submit" className="ls-submit-btn" disabled={fpLoading}>
                    {fpLoading ? "Updating Password..." : "Update Password"}
                 </button>
             </form>
           )}

          </div>
       </div>
      )}
   </div>
  );
}

export default LoginSignup;