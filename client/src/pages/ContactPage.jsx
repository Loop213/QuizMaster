import { MailCheck, SendHorizontal } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client.js';

const initialFormState = {
  name: '',
  email: '',
  message: '',
};

function ContactPage() {
  const [formData, setFormData] = useState(initialFormState);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      setSubmitting(true);
      const { data } = await api.post('/contact', formData);
      toast.success(data.message || 'Message sent successfully');
      setFormData(initialFormState);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to send message');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.95fr_1.05fr]">
      <section className="glass-card flex flex-col justify-between gap-8 p-8">
        <div>
          <p className="soft-label">Contact Us</p>
          <h2 className="mt-4 text-4xl font-black tracking-tight text-slate-900 dark:text-white">
            Have feedback, a question, or a support request?
          </h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Send a message and it will be emailed directly to the QuizMaster inbox. This is helpful for quiz issues, suggestions, or collaboration requests.
          </p>
        </div>

        <div className="grid gap-4">
          <div className="rounded-3xl bg-teal-100 p-5 dark:bg-teal-900/30">
            <MailCheck className="mb-3 text-teal-700 dark:text-teal-300" />
            <p className="font-bold text-slate-900 dark:text-white">Direct Email Delivery</p>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
              Messages are sent to `vk2103singh@gmail.com` using the backend Nodemailer service.
            </p>
          </div>
        </div>
      </section>

      <form className="glass-card space-y-4 p-8" onSubmit={handleSubmit}>
        <input
          className="input-field"
          placeholder="Your name"
          value={formData.name}
          onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
        />
        <input
          className="input-field"
          type="email"
          placeholder="Your email"
          value={formData.email}
          onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
        />
        <textarea
          className="input-field min-h-44"
          placeholder="Write your message"
          value={formData.message}
          onChange={(event) => setFormData((current) => ({ ...current, message: event.target.value }))}
        />

        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          <SendHorizontal size={16} />
          {submitting ? 'Sending...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
}

export default ContactPage;
