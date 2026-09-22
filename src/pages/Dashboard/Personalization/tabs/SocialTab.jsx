import {
    FiInstagram, FiTwitter, FiMail,
    FiGithub, FiLinkedin, FiYoutube
} from "react-icons/fi";

function SocialTab({ socialLinks, setSocialLinks }) {
    const handleSocialChange = (key, value) => {
        setSocialLinks(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className="personalization-social-only">
            <div className="personalization-config personalization-config--full">
                <div className="config-content">
                    <div className="control-group">
                        <label>Redes Sociais</label>
                        <p className="field-hint">Deixe em branco para ocultar a rede social.</p>
                        <div className="social-inputs">
                            <div className="social-input-wrapper">
                                <FiInstagram size={18} className="social-icon" color="#E4405F" />
                                <input
                                    type="url"
                                    value={socialLinks.instagram || ""}
                                    onChange={(e) => handleSocialChange('instagram', e.target.value)}
                                    placeholder="Instagram"
                                    className="social-input"
                                />
                            </div>
                            <div className="social-input-wrapper">
                                <FiTwitter size={18} className="social-icon" color="#1DA1F2" />
                                <input
                                    type="url"
                                    value={socialLinks.twitter || ""}
                                    onChange={(e) => handleSocialChange('twitter', e.target.value)}
                                    placeholder="Twitter/X"
                                    className="social-input"
                                />
                            </div>
                            <div className="social-input-wrapper">
                                <FiMail size={18} className="social-icon" color="#EA4335" />
                                <input
                                    type="email"
                                    value={socialLinks.email || ""}
                                    onChange={(e) => handleSocialChange('email', e.target.value)}
                                    placeholder="Email"
                                    className="social-input"
                                />
                            </div>
                            <div className="social-input-wrapper">
                                <FiGithub size={18} className="social-icon" color="#181717" />
                                <input
                                    type="url"
                                    value={socialLinks.github || ""}
                                    onChange={(e) => handleSocialChange('github', e.target.value)}
                                    placeholder="GitHub"
                                    className="social-input"
                                />
                            </div>
                            <div className="social-input-wrapper">
                                <FiLinkedin size={18} className="social-icon" color="#0A66C2" />
                                <input
                                    type="url"
                                    value={socialLinks.linkedin || ""}
                                    onChange={(e) => handleSocialChange('linkedin', e.target.value)}
                                    placeholder="LinkedIn"
                                    className="social-input"
                                />
                            </div>
                            <div className="social-input-wrapper">
                                <FiYoutube size={18} className="social-icon" color="#FF0000" />
                                <input
                                    type="url"
                                    value={socialLinks.youtube || ""}
                                    onChange={(e) => handleSocialChange('youtube', e.target.value)}
                                    placeholder="YouTube"
                                    className="social-input"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SocialTab;