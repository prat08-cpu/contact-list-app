// All contacts we have loaded from the backend
let contacts = [];

// ------------ Rendering ------------ //

function renderContact(contact) {
  const list = document.querySelector(".Contact_list");

  // If full re-render is happening, this guard is not needed,
  // but leaving the structure similar to your original code.
  const existing = document.querySelector(`[data-key='${contact._id}']`);
  if (contact.deleted) {
    if (existing) existing.remove();
    return;
  }

  // Create article node
  const node = document.createElement("article");
  node.setAttribute("class", "person");
  node.setAttribute("data-key", contact._id);

  node.innerHTML = `
    <img src="${contact.imageurl || ""}">
    <div class="contactdetail">
      <h1><i class="fas fa-user-circle contactIcon"></i> ${contact.name}</h1>
      <p><i class="fas fa-envelope contactIcon"></i> ${contact.email}</p>
      <p><i class="fas fa-phone-alt contactIcon"></i> ${contact.contactnumber}</p>
    </div>
    <button class="delete-contact js-delete-contact">
      <svg fill="var(--svgcolor)" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
      </svg>
    </button>
  `;

  list.append(node);
}

function renderAllContacts() {
  const list = document.querySelector(".Contact_list");
  list.innerHTML = "";
  contacts.forEach(renderContact);
}

// ------------ Backend calls ------------ //

async function loadContacts() {
  try {
    const res = await fetch("/api/contacts");
    contacts = await res.json();
    renderAllContacts();
  } catch (err) {
    console.error("Failed to load contacts from backend:", err);
  }
}

async function addContactToBackend(contact) {
  try {
    const res = await fetch("/api/contacts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(contact),
    });

    if (!res.ok) {
      console.error("Failed to create contact");
      return;
    }

    const savedContact = await res.json(); // will include _id from Mongo
    contacts.push(savedContact);
    renderAllContacts();
  } catch (err) {
    console.error("Error while adding contact:", err);
  }
}

async function deleteContactFromBackend(id) {
  try {
    const res = await fetch(`/api/contacts/${id}`, {
      method: "DELETE",
    });

    if (!res.ok && res.status !== 204) {
      console.error("Failed to delete contact");
      return;
    }

    contacts = contacts.filter((c) => c._id !== id);
    renderAllContacts();
  } catch (err) {
    console.error("Error while deleting contact:", err);
  }
}

// ------------ Form handling ------------ //

const form = document.querySelector(".js-form");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const contact = {
    name: document.getElementById("fullName").value,
    email: document.getElementById("myEmail").value,
    imageurl: document.getElementById("imgurl").value,
    contactnumber: document.getElementById("myTel").value,
  };

  await addContactToBackend(contact);
  form.reset();
});

// ------------ Delete handling ------------ //

const list = document.querySelector(".Contact_list");

list.addEventListener("click", (event) => {
  // we might click on svg/path/button, so climb up to the button
  const deleteBtn = event.target.closest(".js-delete-contact");
  if (!deleteBtn) return;

  const itemKey = deleteBtn.parentElement.dataset.key; // this is _id
  deleteContactFromBackend(itemKey);
});

// ------------ Initial load ------------ //

document.addEventListener("DOMContentLoaded", () => {
  loadContacts();
});
