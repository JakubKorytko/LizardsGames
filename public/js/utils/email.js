/**
 * Opens email dialog with contact email
 * @param {string} contactEmail - Contact email address
 */
export function openEmailDialog(contactEmail) {
  const size = window.innerWidth <= 800 ? '50%' : '30%';
  
  $.confirm({
    closeIcon: true,
    boxWidth: size,
    useBootstrap: false,
    title: 'Email',
    content: contactEmail,
    buttons: {
      copy: {
        text: 'Copy to clipboard',
        action: async function() {
          // Import dynamically to avoid circular dependencies
          const { copyToClipboard } = await import('./clipboard.js');
          await copyToClipboard(contactEmail);
          $.alert({
            boxWidth: size,
            useBootstrap: false,
            title: 'Copied!',
            content: '',
          });
        }
      },
      send: {
        text: 'Send email',
        btnClass: 'btn-blue',
        action: function() {
          window.open(`mailto:${contactEmail}`);
        }
      }
    }
  });
}

