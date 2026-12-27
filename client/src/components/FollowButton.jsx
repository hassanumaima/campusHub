import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import getErrorMessage from '../api/getErrorMessage.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

// Only students can follow. Visitors are sent to log in first.
export default function FollowButton({ society, isFollowing, onChange }) {
  const { user } = useAuth();
  const showToast = useToast();
  const [isSaving, setIsSaving] = useState(false);

  if (!user) {
    return (
      <Link to="/login" state={{ from: `/societies/${society._id}` }} className="btn-primary">
        Log in to follow
      </Link>
    );
  }
  if (user.role !== 'student') return null;

  const handleClick = async () => {
    const url = `/societies/${society._id}/follow`;
    setIsSaving(true);
    try {
      await (isFollowing ? api.delete(url) : api.post(url));
      showToast(isFollowing ? `You unfollowed ${society.name}.` : `You are following ${society.name}.`);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
    await onChange();
    setIsSaving(false);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isSaving}
      className={isFollowing ? 'btn-secondary' : 'btn-primary'}
    >
      {isFollowing ? 'Unfollow' : 'Follow'}
    </button>
  );
}
