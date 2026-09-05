import * as React from 'react';

interface EmailTemplateProps {
  firstName?: string;
}

export function EmailTemplate({ firstName }: EmailTemplateProps) {
  const displayName = firstName ? firstName : "there";

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '460px', margin: '0 auto', padding: '24px', backgroundColor: '#faf5ff', borderRadius: '8px', border: '1px solid #e9d5ff' }}>
      <h2 style={{ color: '#9333ea', marginTop: 0, fontSize: '20px' }}>Welcome, {displayName}!</h2>
      <p style={{ color: '#4b5563', fontSize: '14px', lineHeight: 1.5 }}>
        We're thrilled to have you on board. Your account is all set up, and you can now start creating and collaborating on documents.
      </p>
      <div style={{ textAlign: 'center', margin: '24px 0' }}>
        <a href="http://localhost:3000" style={{ backgroundColor: '#9333ea', color: '#ffffff', padding: '10px 20px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold', fontSize: '14px' }}>Open Docs</a>
      </div>
      <p style={{ color: '#6b7280', fontSize: '12px', lineHeight: 1.4 }}>
        If you didn't create an account, you can safely ignore this email.
      </p>
    </div>
  );
}