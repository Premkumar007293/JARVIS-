import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useJarvis } from '../context/JarvisContext';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Shield, Trash2, Edit3, Save, X, RefreshCw } from 'lucide-react';
import './Profile.css';

const Profile = () => {
  const { user, updateProfile, deleteAccount } = useAuth();
  const { statusText } = useJarvis();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: user?.username || '',
    email: user?.email || '',
    profileInfo: {
      fullName: user?.profileInfo?.fullName || '',
      occupation: user?.profileInfo?.occupation || '',
      bio: user?.profileInfo?.bio || ''
    }
  });

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(formData);
      setIsEditing(false);
    } catch (err) {
      alert(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("WARNING: Terminal protocol termination will purge all biometric records. Proceed?")) {
      try {
        await deleteAccount();
      } catch (err) {
        alert(err);
      }
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="profile-container"
    >
      <header className="profile-header">
        <div>
          <h1>IDENTITY MATRIX</h1>
          <p>BIOMETRIC DATA MANAGEMENT // PROTOCOL 4-19</p>
        </div>
        <div className="profile-actions">
          {!isEditing ? (
            <button onClick={() => setIsEditing(true)} className="btn-action edit">
              <Edit3 size={18}/> EDIT PROTOCOL
            </button>
          ) : (
            <button onClick={() => setIsEditing(false)} className="btn-action abort">
              <X size={18}/> ABORT
            </button>
          )}
        </div>
      </header>

      <form onSubmit={handleUpdate}>
        <div className="profile-grid">
          
          {/* Identity Credentials */}
          <div className="profile-card">
            <h3 className="card-header"><User size={18}/> SYSTEM IDENTITY</h3>
            <div className="field-group">
              <Field label="SERVICE TAG (USERNAME)" value={formData.username} isEditing={isEditing} 
                onChange={(v) => setFormData({...formData, username: v})} />
              <Field label="ENCRYPTION KEY (EMAIL)" value={formData.email} isEditing={isEditing}
                onChange={(v) => setFormData({...formData, email: v})} />
              <div className="field-item">
                <label>ASSIGNED UID</label>
                <span style={{ color: '#0ff', fontSize: '0.9rem' }}>{user?.profileInfo?.serviceTag}</span>
              </div>
            </div>
          </div>

          {/* Access Credentials */}
          <div className="profile-card">
            <h3 className="card-header"><Shield size={18}/> ACCESS CREDENTIALS</h3>
            <div className="field-group">
              <Field label="FULL IDENTITY NAME" value={formData.profileInfo.fullName} isEditing={isEditing}
                onChange={(v) => setFormData({...formData, profileInfo: {...formData.profileInfo, fullName: v}})} />
              <Field label="CORE OCCUPATION" value={formData.profileInfo.occupation} isEditing={isEditing}
                onChange={(v) => setFormData({...formData, profileInfo: {...formData.profileInfo, occupation: v}})} />
              <div className="field-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ margin: 0 }}>CLEARANCE</label>
                <span style={{ color: '#0f0', fontSize: '0.8rem' }}>{user?.profileInfo?.securityClearance}</span>
              </div>
            </div>
          </div>

          {/* Biometric Bio */}
          <div className="profile-card bio-card">
            <h3 className="card-header"><Edit3 size={18}/> BIOMETRIC NOTES</h3>
            {isEditing ? (
              <textarea 
                value={formData.profileInfo.bio}
                onChange={(e) => setFormData({...formData, profileInfo: {...formData.profileInfo, bio: e.target.value}})}
                className="field-input"
                rows={4}
              />
            ) : (
              <p className="bio-text">
                {user?.profileInfo?.bio || 'No records found.'}
              </p>
            )}
          </div>

        </div>

        <AnimatePresence>
          {isEditing && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="save-section"
            >
              <button type="submit" disabled={loading} className="btn-save">
                {loading ? <RefreshCw className="spin" size={18}/> : <Save size={18}/>} 
                {loading ? ' SYNCHRONIZING...' : ' SAVE IDENTITY MATRIX'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {!isEditing && (
        <div className="danger-zone">
          <h4>DANGER ZONE</h4>
          <p>Once terminated, your identity cannot be recovered from the grid.</p>
          <button onClick={handleDelete} className="btn-delete">
            <Trash2 size={18}/> TERMINAL DE-INITIALIZATION
          </button>
        </div>
      )}
      
      <p className="profile-footer">
        NODE: {window.location.hostname} | STATUS: {statusText}
      </p>
    </motion.div>
  );
};

const Field = ({ label, value, isEditing, onChange }) => (
  <div className="field-item">
    <label>{label}</label>
    {isEditing ? (
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className="field-input" />
    ) : (
      <span className="field-value">{value}</span>
    )}
  </div>
);

export default Profile;
