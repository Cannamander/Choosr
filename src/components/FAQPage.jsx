import React from 'react';

function FAQPage() {
  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <h1 className="text-3xl font-bold mb-6">Frequently Asked Questions</h1>
      <div className="space-y-4">
        <div className="bg-gray-800 p-4 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold">What is Choosr?</h2>
          <p className="mt-2">
            Choosr is an application designed to help you make decisions by providing curated suggestions based on your preferences. Whether you're deciding what to eat, what movie to watch, or how to spend your free time, Choosr can help you choose.
          </p>
        </div>

        <div className="bg-gray-800 p-4 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold">How do I set my preferences?</h2>
          <p className="mt-2">
            You can set your preferences by navigating to the Settings page. There, you'll find a list of categories and options. Simply check or uncheck the options to tailor your suggestion feed to your liking.
          </p>
        </div>

        <div className="bg-gray-800 p-4 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold">How does the suggestion system work?</h2>
          <p className="mt-2">
            The suggestion system uses your selected preferences to generate a list of options that match your interests. You can view these suggestions on the User Landing Page and make selections based on what you feel like doing.
          </p>
        </div>

        <div className="bg-gray-800 p-4 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold">Can I change my preferences later?</h2>
          <p className="mt-2">
            Yes, you can change your preferences at any time by going back to the Settings page. Your changes will be saved and used to update your suggestion feed.
          </p>
        </div>

        <div className="bg-gray-800 p-4 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold">What should I do if I encounter an issue?</h2>
          <p className="mt-2">
            If you encounter any issues while using Choosr, please contact our support team by clicking the "Contact Us" button on the Support page. We are here to help!
          </p>
        </div>
      </div>
    </div>
  );
}

export default FAQPage; 