import React, { useState } from 'react';

function FAQPage() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const faqs = [
    { question: 'How to use the app?', answer: 'Here is how you use the app...' },
    { question: 'How to delete your account?', answer: 'To delete your account, go to settings...' },
    { question: 'Explanation of key features', answer: 'Our app offers several key features...' },
  ];

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <h1 className="text-3xl font-bold mb-4">Frequently Asked Questions</h1>
      <div className="space-y-4">
        {faqs.map((faq, index) => (
          <div key={index} className="bg-gray-800 p-4 rounded-lg">
            <h2
              className="text-xl font-semibold cursor-pointer"
              onClick={() => toggleFAQ(index)}
            >
              {faq.question}
            </h2>
            {openIndex === index && <p className="mt-2">{faq.answer}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

export default FAQPage; 