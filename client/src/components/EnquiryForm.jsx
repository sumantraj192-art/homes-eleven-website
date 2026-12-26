import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ENQUIRY_INTEREST_OPTIONS,
  LOCATIONS,
  buildWhatsAppUrl,
} from '../data/properties.js';
import { isApiConfigured, submitEnquiry } from '../services/api.js';
import { SPRING_HOVER } from './MotionPrimitives.jsx';

const PHONE_PATTERN = /^\+?\d{10,13}$/;

export function EnquiryForm({
  selectedInterest = '',
  selectionTick = 0,
  propertyId = null,
}) {
  const [formValues, setFormValues] = useState({
    name: '',
    phone: '',
    interest: selectedInterest,
    location: '',
    budget: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (selectedInterest) {
      setFormValues((prev) => ({ ...prev, interest: selectedInterest }));
      setErrors((prev) => ({ ...prev, interest: undefined }));
    }
  }, [selectedInterest, selectionTick]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedName = formValues.name.trim();
    const cleanedPhone = formValues.phone.trim().replace(/[\s\-()]/g, '');

    if (trimmedName.length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }

    if (!PHONE_PATTERN.test(cleanedPhone)) {
      nextErrors.phone =
        'Please enter a valid 10–13 digit mobile number (e.g. 9876543210 or +919876543210).';
    }

    if (!formValues.interest.trim()) {
      nextErrors.interest = 'Please select a property category or service.';
    }

    return nextErrors;
  };

  const buildMessageUrl = (vals) => {
    const lines = [
      'Hello Homes Eleven, I would like to make a property enquiry.',
      `Name: ${vals.name}`,
      `Mobile: ${vals.phone}`,
      `Interested in: ${vals.interest}`,
      vals.location ? `Preferred location: ${vals.location}` : '',
      vals.budget ? `Approximate budget: ${vals.budget}` : '',
      vals.message ? `Additional details: ${vals.message}` : '',
    ].filter(Boolean);

    return buildWhatsAppUrl(lines.join('\n'));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus(null);
      return;
    }

    const cleaned = {
      name: formValues.name.trim(),
      phone: formValues.phone.trim(),
      interest: formValues.interest.trim(),
      location: formValues.location.trim(),
      budget: formValues.budget.trim(),
      message: formValues.message.trim(),
    };

    const whatsappUrl = buildMessageUrl(cleaned);

    if (isApiConfigured) {
      setSubmitting(true);
      setStatus(null);
      try {
        await submitEnquiry({
          name: cleaned.name,
          phone: cleaned.phone,
          propertyCategory: cleaned.interest,
          preferredLocation: cleaned.location,
          budget: cleaned.budget,
          message: cleaned.message,
          propertyId: propertyId || null,
        });

        setFormValues({
          name: '',
          phone: '',
          interest: '',
          location: '',
          budget: '',
          message: '',
        });
        setErrors({});
        setStatus({
          type: 'success',
          url: whatsappUrl,
          text: 'Thank you! Your enquiry has been saved and our team has been notified. Want a faster reply?',
        });
      } catch (error) {
        setStatus({
          type: 'error',
          url: whatsappUrl,
          text:
            error.message ||
            'Could not save your enquiry right now. Please chat with us directly on WhatsApp below:',
        });
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Static fallback when VITE_API_BASE_URL is not configured
    const popup = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    if (!popup || popup.closed || typeof popup.closed === 'undefined') {
      setStatus({
        type: 'warning',
        url: whatsappUrl,
        text: 'Your browser blocked the WhatsApp window. Use the direct link below to send your enquiry:',
      });
    } else {
      setStatus({
        type: 'success',
        url: whatsappUrl,
        text: 'WhatsApp opened with your enquiry details ready to send. If it did not open, use the link below:',
      });
    }
  };

  return (
    <form className="enquiry-form" id="enquiryForm" onSubmit={handleSubmit} noValidate>
      <h3>Share your requirement</h3>
      <p>Complete the details below and our advisory team will get back to you.</p>

      <label htmlFor="name">Your name</label>
      <input
        id="name"
        name="name"
        type="text"
        autoComplete="name"
        minLength={2}
        maxLength={100}
        placeholder="Enter your name"
        value={formValues.name}
        onChange={handleChange}
        aria-invalid={Boolean(errors.name)}
        aria-describedby={errors.name ? 'name-error' : undefined}
        required
      />
      {errors.name ? (
        <span className="field-error" id="name-error" role="alert">
          {errors.name}
        </span>
      ) : null}

      <label htmlFor="phone">Mobile number</label>
      <input
        id="phone"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        maxLength={18}
        placeholder="Enter your mobile number"
        value={formValues.phone}
        onChange={handleChange}
        aria-invalid={Boolean(errors.phone)}
        aria-describedby={errors.phone ? 'phone-error' : undefined}
        required
      />
      {errors.phone ? (
        <span className="field-error" id="phone-error" role="alert">
          {errors.phone}
        </span>
      ) : null}

      <label htmlFor="interest">I&apos;m interested in</label>
      <select
        id="interest"
        name="interest"
        value={formValues.interest}
        onChange={handleChange}
        aria-invalid={Boolean(errors.interest)}
        aria-describedby={errors.interest ? 'interest-error' : undefined}
        required
      >
        <option value="">Select property category</option>
        {ENQUIRY_INTEREST_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {errors.interest ? (
        <span className="field-error" id="interest-error" role="alert">
          {errors.interest}
        </span>
      ) : null}

      <label htmlFor="location">Preferred location</label>
      <select
        id="location"
        name="location"
        value={formValues.location}
        onChange={handleChange}
      >
        <option value="">Select location (optional)</option>
        {LOCATIONS.map((loc) => (
          <option key={loc.slug} value={loc.name}>
            {loc.name}
          </option>
        ))}
        <option value="Open to suggestions">Open to suggestions</option>
      </select>

      <label htmlFor="budget">Approximate budget (optional)</label>
      <input
        id="budget"
        name="budget"
        type="text"
        maxLength={80}
        placeholder="e.g. ₹50 lakh – ₹1 crore"
        value={formValues.budget}
        onChange={handleChange}
      />

      <label htmlFor="message">Additional details (optional)</label>
      <textarea
        id="message"
        name="message"
        rows={3}
        maxLength={600}
        placeholder="Tell us a little more about your requirement"
        value={formValues.message}
        onChange={handleChange}
      />

      <motion.button
        className="btn btn-blue form-submit"
        type="submit"
        disabled={submitting}
        whileHover={submitting ? undefined : { scale: 1.02, y: -1 }}
        whileTap={submitting ? undefined : { scale: 0.98 }}
        transition={SPRING_HOVER}
      >
        {submitting ? 'Submitting enquiry...' : 'Submit enquiry'} <span>↗</span>
      </motion.button>

      {status ? (
        <div
          className={`form-status ${
            status.type === 'success'
              ? 'form-status-success'
              : status.type === 'error'
                ? 'form-status-error'
                : ''
          }`.trim()}
          role={status.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
        >
          <div>{status.text}</div>
          <a href={status.url} target="_blank" rel="noopener noreferrer">
            Quick chat on WhatsApp (+91 87663 21346) ↗
          </a>
        </div>
      ) : null}

      <small>
        Prefer instant messaging?{' '}
        <a
          href={buildWhatsAppUrl(
            'Hello Homes Eleven, I would like to discuss a property requirement.'
          )}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: '#173c5a', fontWeight: 700, textDecoration: 'underline' }}
        >
          Chat on WhatsApp ↗
        </a>
      </small>
    </form>
  );
}
