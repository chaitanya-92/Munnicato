import React, { useState } from 'react';

/** Circular avatar shared by the profile trigger and account menu. */
export default function ProfileAvatar({ person, className = '' }) {
  const [failedPicture, setFailedPicture] = useState(null);
  const picture = person?.picture;
  const initial = (person?.name || person?.email || 'U').trim().charAt(0).toUpperCase() || 'U';
  const showPicture = picture && picture !== failedPicture;
  return showPicture
    ? <img src={picture} referrerPolicy="no-referrer" alt="" className={'profile-avatar '+className} onError={()=>setFailedPicture(picture)}/>
    : <span aria-hidden="true" className={'profile-avatar profile-initial '+className}>{initial}</span>;
}
