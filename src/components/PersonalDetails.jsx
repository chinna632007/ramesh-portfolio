import { motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  Globe,
  Languages,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  User,
  UserCheck,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import Reveal from './Reveal';

export default function PersonalDetails() {
  const { data, isEditMode, previewMode, updatePortfolioData } = usePortfolio();
  const { profile } = data;
  const isEditing = isEditMode && !previewMode;

  const handleUpdate = (field, value) => {
    updatePortfolioData((prev) => ({
      ...prev,
      profile: { ...prev.profile, [field]: value },
    }));
  };

  const detailsList = [
    {
      id: 'fullName',
      icon: User,
      label: 'Full Name',
      value: profile.name || 'Dasari Ramesh',
      field: 'name',
    },
    {
      id: 'dob',
      icon: Calendar,
      label: 'Date of Birth',
      value: profile.dob || '06 March 2007',
      field: 'dob',
    },
    {
      id: 'gender',
      icon: UserCheck,
      label: 'Gender',
      value: profile.gender || 'Male',
      field: 'gender',
    },
    {
      id: 'fatherName',
      icon: User,
      label: "Father's Name",
      value: profile.fatherName || 'Yernibabu',
      field: 'fatherName',
    },
    {
      id: 'nationality',
      icon: Globe,
      label: 'Nationality',
      value: profile.nationality || 'Indian',
      field: 'nationality',
    },
    {
      id: 'languages',
      icon: Languages,
      label: 'Languages Known',
      value: (profile.languages || ['English', 'Telugu']).join(', '),
      field: 'languages',
      isList: true,
    },
    {
      id: 'fullAddress',
      icon: MapPin,
      label: 'Permanent Address',
      value: profile.fullAddress || 'Jami, Vizianagaram, Andhra Pradesh – 535250',
      field: 'fullAddress',
    },
    {
      id: 'phone',
      icon: Phone,
      label: 'Contact Phone',
      value: profile.phone || '+91 8328240399',
      field: 'phone',
      href: `tel:${(profile.phone || '+918328240399').replace(/\s+/g, '')}`,
    },
    {
      id: 'email',
      icon: Mail,
      label: 'Official Email',
      value: profile.email || 'dasariramesh372007@gmail.com',
      field: 'email',
      href: `mailto:${profile.email || 'dasariramesh372007@gmail.com'}`,
    },
  ];

  return (
    <section id="personal-details" className="section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="section-eyebrow">07 / Personal Details</span>
            <h2 className="section-title">Verified Personal &amp; Resume Details</h2>
            <p className="section-subtitle">
              Verified identity, official background, and declaration directly from Dasari Ramesh&apos;s resume.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className={`card personal-details-card ${isEditing ? 'editing-card' : ''}`}>
            {/* Animated Border Beam */}
            <div className="featured-border-beam" aria-hidden="true" />

            {/* Header row */}
            <div className="personal-details-header">
              <div className="personal-details-title-row">
                <div className="fact-icon" style={{ width: 44, height: 44 }} aria-hidden="true">
                  <ShieldCheck size={22} color="var(--accent-light)" />
                </div>
                <div>
                  <h3 className="personal-details-title">Official Candidate Information</h3>
                  <p className="personal-details-subtitle">
                    Source verified from original resume document
                  </p>
                </div>
              </div>
              <span className="badge badge-accent">
                <CheckCircle2 size={13} />
                <span>Verified Resume Details</span>
              </span>
            </div>

            {/* Split layout: Photo Card Left, Details Grid Right */}
            <div className="personal-details-split">
              {/* Left Column: Photo & Core Badge */}
              <div className="personal-details-photo-col">
                <div className="personal-photo-frame">
                  <img
                    src="/images/profile.jpg"
                    alt="Dasari Ramesh — Profile Photo"
                    className="personal-photo-img"
                    onError={(e) => {
                      e.currentTarget.src = '/images/project-polling.svg';
                    }}
                  />
                  <div className="personal-photo-tag">
                    <CheckCircle2 size={13} color="#10b981" />
                    <span>Verified Profile</span>
                  </div>
                </div>

                <div className="personal-photo-meta">
                  <h4 className="personal-meta-name">{profile.name || 'Dasari Ramesh'}</h4>
                  <p className="personal-meta-role">
                    {profile.title || 'Full Stack Developer'}
                  </p>
                  <p className="personal-meta-edu">
                    Diploma in Computer Engineering
                  </p>
                  <span className="badge badge-muted" style={{ marginTop: 6, fontSize: '0.74rem' }}>
                    Andhra Polytechnic, Kakinada
                  </span>
                </div>
              </div>

              {/* Right Column: Grid of Verified Details */}
              <div className="personal-details-grid-col">
                <div className="personal-details-grid">
                  {detailsList.map((item) => {
                    const Icon = item.icon;
                    return (
                      <motion.div
                        key={item.id}
                        className="personal-detail-item"
                        whileHover={{ y: -3, transition: { duration: 0.2 } }}
                      >
                        <div className="detail-label-row">
                          <Icon size={14} color="var(--accent-light)" />
                          <span>{item.label}</span>
                        </div>

                        {isEditing ? (
                          <input
                            type="text"
                            className="inline-input"
                            value={item.value}
                            onChange={(e) => {
                              if (item.isList) {
                                handleUpdate(
                                  item.field,
                                  e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                                );
                              } else {
                                handleUpdate(item.field, e.target.value);
                              }
                            }}
                          />
                        ) : item.href ? (
                          <a href={item.href} className="detail-value detail-link">
                            {item.value}
                          </a>
                        ) : (
                          <div className="detail-value">{item.value}</div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Resume Declaration Box at Bottom */}
            <div className="resume-declaration-box">
              <div className="declaration-quote">
                &ldquo;{profile.declaration ||
                  'I hereby declare that the information provided above is true and correct to the best of my knowledge and belief.'}&rdquo;
              </div>
              <div className="declaration-footer">
                <span>
                  <strong>Place:</strong> {profile.declarationPlace || 'Kakinada'}
                </span>
                <span>
                  <strong>Declared by:</strong> {profile.name || 'Dasari Ramesh'}
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
