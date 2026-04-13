"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { AuthenticatedWorkspace } from "@/components/authenticated-workspace";
import { EmptyState } from "@/components/ui/layout";
import { authenticatedFetch, getAuthToken } from "@/lib/auth-utils";
import { construireUrlApi } from "@/lib/config";
import { useAuth } from "@/hooks/useAuth";

type Conversation = {
  id: string;
  created_at: string;
  participant_names?: string;
  last_message?: string | null;
  last_message_at?: string | null;
};

type Message = { id: string; id_utilisateur: string; role: string; contenu: string; created_at: string };

type RecipientRole = "admin" | "entreprise";

type Recipient = {
  id_utilisateur: string;
  nom: string;
  role: RecipientRole;
  email: string;
  subtitle?: string;
};

type ProfileResponse = {
  photo_profil_url?: string;
};

const READ_STATE_KEY = "candidate_message_read_state_v1";

export default function MessagesPageProtegee() {
  return (
    <AuthenticatedWorkspace rolesAutorises={["admin", "candidat", "entreprise", "inspecteur", "aneti"]}>
      <MessagesPage />
    </AuthenticatedWorkspace>
  );
}

function MessagesPage() {
  const { utilisateur } = useAuth();
  const isCandidate = utilisateur?.role === "candidat";
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [convId, setConvId] = useState<string | null>(null);
  const [recipientQuery, setRecipientQuery] = useState("");
  const [recipientSuggestions, setRecipientSuggestions] = useState<Recipient[]>([]);
  const [adminContacts, setAdminContacts] = useState<Recipient[]>([]);
  const [selectedRecipient, setSelectedRecipient] = useState<Recipient | null>(null);
  const [newConversationMessage, setNewConversationMessage] = useState("");
  const [replyDraft, setReplyDraft] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [threadSearch, setThreadSearch] = useState("");
  const [userPhotoUrl, setUserPhotoUrl] = useState<string | null>(null);
  const [readState, setReadState] = useState<Record<string, string>>(() => {
    if (typeof window === "undefined") {
      return {};
    }

    try {
      const stored = window.localStorage.getItem(READ_STATE_KEY);
      return stored ? (JSON.parse(stored) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });
  const sseRef = useRef<EventSource | null>(null);

  useEffect(() => {
    if (!utilisateur) {
      return;
    }

    window.localStorage.setItem(READ_STATE_KEY, JSON.stringify(readState));
  }, [readState, utilisateur]);

  const chargerConversations = async () => {
    setStatus(null);

    try {
      const res = await authenticatedFetch(construireUrlApi("/api/chat/conversations"));
      const data = await res.json();
      if (res.ok) {
        setConversations(Array.isArray(data.donnees) ? data.donnees : []);
      } else {
        setStatus(data.message || "Unable to load conversations.");
      }
    } catch (error: unknown) {
      setStatus(error instanceof Error ? error.message : "Unable to load conversations.");
    }
  };

  const chargerPhotoUtilisateur = async () => {
    if (!utilisateur?.id_utilisateur) {
      return;
    }

    const endpointByRole: Record<string, string> = {
      candidat: `/api/candidats/profil/${utilisateur.id_utilisateur}`,
      entreprise: `/api/entreprises/profil/${utilisateur.id_utilisateur}`,
      admin: `/api/admin/profil/${utilisateur.id_utilisateur}`,
      inspecteur: `/api/admin/profil/${utilisateur.id_utilisateur}`,
      aneti: `/api/admin/profil/${utilisateur.id_utilisateur}`,
    };

    const endpoint = endpointByRole[utilisateur.role];
    if (!endpoint) {
      setUserPhotoUrl(null);
      return;
    }

    try {
      const res = await authenticatedFetch(construireUrlApi(endpoint));
      const data = await res.json();
      if (!res.ok) {
        setUserPhotoUrl(null);
        return;
      }

      const donnees = (data.donnees || {}) as ProfileResponse;
      if (!donnees.photo_profil_url) {
        setUserPhotoUrl(null);
        return;
      }

      setUserPhotoUrl(
        donnees.photo_profil_url.startsWith("data:")
          ? donnees.photo_profil_url
          : construireUrlApi(donnees.photo_profil_url),
      );
    } catch {
      setUserPhotoUrl(null);
    }
  };

  const chargerSuggestions = async (query: string, roleFilter?: RecipientRole) => {
    setRecipientQuery(query);
    setSelectedRecipient((current) => {
      if (!query.trim()) {
        return current?.role === "admin" && roleFilter === "entreprise" ? current : null;
      }

      return current?.nom === query ? current : null;
    });

    if (!query.trim()) {
      setRecipientSuggestions([]);
      return;
    }

    try {
      const params = new URLSearchParams({ q: query });
      if (roleFilter) {
        params.set("role", roleFilter);
      }

      const res = await authenticatedFetch(construireUrlApi(`/api/chat/destinataires?${params.toString()}`));
      const data = await res.json();
      if (res.ok) {
        setRecipientSuggestions(Array.isArray(data.donnees) ? data.donnees : []);
      }
    } catch {}
  };

  const chargerContactsAdmin = async () => {
    try {
      const res = await authenticatedFetch(construireUrlApi("/api/chat/destinataires?role=admin"));
      const data = await res.json();
      if (res.ok) {
        setAdminContacts(Array.isArray(data.donnees) ? data.donnees : []);
      }
    } catch {}
  };

  const selectionnerDestinataire = (recipient: Recipient) => {
    setSelectedRecipient(recipient);
    if (recipient.role === "entreprise") {
      setRecipientQuery(recipient.nom);
      setRecipientSuggestions([]);
    }
  };

  const marquerConversationCommeLue = (conversationId: string, timestamp?: string | null) => {
    setReadState((current) => ({
      ...current,
      [conversationId]: timestamp || new Date().toISOString(),
    }));
  };

  const marquerConversationCommeNonLue = (conversationId: string) => {
    setReadState((current) => {
      const next = { ...current };
      delete next[conversationId];
      return next;
    });
  };

  const chargerMessages = async (id: string) => {
    setStatus(null);

    try {
      const res = await authenticatedFetch(construireUrlApi(`/api/chat/conversations/${id}/messages`));
      const data = await res.json();
      if (res.ok) {
        const loadedMessages = Array.isArray(data.donnees) ? data.donnees : [];
        setConvId(id);
        setMessages(loadedMessages);
        setReplyDraft("");
        marquerConversationCommeLue(id, loadedMessages.at(-1)?.created_at);
      } else {
        setStatus(data.message || "Unable to load messages.");
      }
    } catch (error: unknown) {
      setStatus(error instanceof Error ? error.message : "Unable to load messages.");
    }

    if (sseRef.current) {
      sseRef.current.close();
      sseRef.current = null;
    }

    const token = getAuthToken();
    if (!token) return;

    const sse = new EventSource(construireUrlApi(`/api/chat/conversations/${id}/stream?token=${token}`));
    sse.onmessage = (ev) => {
      try {
        const batch = JSON.parse(ev.data);
        if (Array.isArray(batch) && batch.length > 0) {
          setMessages((msgs) => {
            const existing = new Set(msgs.map((item) => item.id));
            return [...msgs, ...batch.filter((item) => !existing.has(item.id))];
          });
          marquerConversationCommeLue(id, batch[batch.length - 1]?.created_at);
          void chargerConversations();
        }
      } catch {}
    };
    sse.onerror = () => sse.close();
    sseRef.current = sse;
  };

  const creerConversation = async () => {
    if (!selectedRecipient) {
      setStatus(isCandidate ? "Choose an admin or a company first." : "Choose a recipient from the suggestions list.");
      return;
    }

    setStatus(null);

    try {
      const res = await authenticatedFetch(construireUrlApi("/api/chat/conversations"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participants: [selectedRecipient.id_utilisateur],
          message_initial: newConversationMessage.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setStatus(data.message || "Unable to create the conversation.");
        return;
      }

      setRecipientQuery("");
      setRecipientSuggestions([]);
      setSelectedRecipient(null);
      setNewConversationMessage("");
      await chargerConversations();
      if (data.donnees?.id) {
        await chargerMessages(data.donnees.id);
      }
    } catch (error: unknown) {
      setStatus(error instanceof Error ? error.message : "Unable to create the conversation.");
    }
  };

  const envoyerMessage = async () => {
    if (!convId) {
      setStatus("Choose a conversation first.");
      return;
    }

    if (!replyDraft.trim()) return;
    setStatus(null);

    try {
      const res = await authenticatedFetch(construireUrlApi(`/api/chat/conversations/${convId}/messages`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contenu: replyDraft }),
      });

      const data = await res.json();
      if (!res.ok) {
        setStatus(data.message || "Unable to send the message.");
        return;
      }

      setReplyDraft("");
      setMessages((msgs) => [...msgs, data.donnees]);
      marquerConversationCommeLue(convId, data.donnees?.created_at);
      await chargerConversations();
    } catch (error: unknown) {
      setStatus(error instanceof Error ? error.message : "Unable to send the message.");
    }
  };

  const chargerConversationsInitiales = useEffectEvent(() => {
    void chargerConversations();
  });

  useEffect(() => {
    chargerConversationsInitiales();
    return () => {
      if (sseRef.current) sseRef.current.close();
    };
  }, []);

  useEffect(() => {
    void chargerPhotoUtilisateur();
  }, [utilisateur?.id_utilisateur, utilisateur?.role]);

  useEffect(() => {
    if (!isCandidate) {
      setAdminContacts([]);
      return;
    }

    void chargerContactsAdmin();
  }, [isCandidate]);

  const activeConversation = useMemo(
    () => conversations.find((item) => item.id === convId) ?? null,
    [convId, conversations],
  );

  const unreadConversations = useMemo(
    () =>
      conversations.filter((conversation) => {
        const lastSeen = readState[conversation.id];
        const lastMessageAt = conversation.last_message_at ?? conversation.created_at;
        return !lastSeen || new Date(lastSeen).getTime() < new Date(lastMessageAt).getTime();
      }),
    [conversations, readState],
  );

  const filteredConversations = useMemo(() => {
    const query = threadSearch.trim().toLowerCase();
    if (!query) {
      return conversations;
    }

    return conversations.filter((conversation) => {
      const haystack = `${conversation.participant_names || ""} ${conversation.last_message || ""}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [conversations, threadSearch]);

  const selectedProfile = selectedRecipient || null;
  const activeContactName = activeConversation?.participant_names || selectedProfile?.nom || "Conversation";

  return (
    <div className="messages-studio">
      <section className="messages-studio-shell">
        <header className="messages-studio-topbar">
          <div className="messages-studio-brand">
            <span className="messages-studio-brand-badge">Messages</span>
            <div>
              <strong>Professional inbox</strong>
              <span>{conversations.length} thread(s) • {unreadConversations.length} unread</span>
            </div>
          </div>

          <div className="messages-studio-topsearch">
            <div className="messages-studio-topsummary">
              <strong>Messaging workspace</strong>
              <span>Structured conversations with admins and registered companies.</span>
            </div>
          </div>

          <div className="messages-studio-userpill">
            <div className="messages-studio-avatar">
              {userPhotoUrl ? <img src={userPhotoUrl} alt={utilisateur?.nom || "User"} className="messages-studio-avatar-image" /> : (utilisateur?.nom?.slice(0, 1).toUpperCase() || "U")}
            </div>
            <div>
              <strong>{utilisateur?.nom || "User"}</strong>
              <span>{utilisateur?.role || "Workspace"}</span>
            </div>
          </div>
        </header>

        {status ? <div className="message message-erreur">{status}</div> : null}

        <div className="messages-studio-grid">
          <aside className="messages-studio-list">
            <div className="messages-studio-panel-head">
              <div>
                <h2>Conversations</h2>
                <p>Find a thread quickly, then continue in the main chat area.</p>
              </div>
            </div>

            <div className="messages-studio-searchblock">
              <input
                className="messages-studio-searchinput"
                value={threadSearch}
                onChange={(e) => setThreadSearch(e.target.value)}
                placeholder="Search in conversations..."
              />
            </div>

            <div className="messages-studio-searchblock">
              <input
                className="messages-studio-searchinput"
                value={recipientQuery}
                onChange={(e) => {
                  const value = e.target.value;
                  void chargerSuggestions(value, isCandidate ? "entreprise" : undefined);
                }}
                placeholder={isCandidate ? "Search a company or admin..." : "Search a recipient..."}
              />
            </div>

            {recipientSuggestions.length > 0 ? (
              <div className="messages-studio-suggestions">
                {recipientSuggestions.map((recipient) => (
                  <button
                    key={recipient.id_utilisateur}
                    type="button"
                    className={`messages-studio-suggestion ${selectedRecipient?.id_utilisateur === recipient.id_utilisateur ? "is-active" : ""}`}
                    onClick={() => selectionnerDestinataire(recipient)}
                  >
                    <div className="messages-studio-suggestion-avatar">{recipient.nom.slice(0, 1).toUpperCase()}</div>
                    <div>
                      <strong>{recipient.nom}</strong>
                      <span>{recipient.role === "admin" ? "Admin" : "Entreprise"} • {recipient.subtitle || recipient.email}</span>
                    </div>
                  </button>
                ))}
              </div>
            ) : null}

            {isCandidate && adminContacts.length > 0 ? (
              <div className="messages-studio-admin-bar">
                <span>Contact admin</span>
                <div className="messages-studio-admin-list">
                  {adminContacts.map((admin) => (
                    <button
                      key={admin.id_utilisateur}
                      type="button"
                      className={`messages-studio-admin-chip ${selectedRecipient?.id_utilisateur === admin.id_utilisateur ? "is-active" : ""}`}
                      onClick={() => selectionnerDestinataire(admin)}
                    >
                      {admin.nom}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="messages-studio-thread-list">
              {filteredConversations.length === 0 ? (
                <EmptyState title="No conversations yet" description="Start your first thread from the right panel." />
              ) : (
                filteredConversations.map((conversation) => {
                  const lastSeen = readState[conversation.id];
                  const lastMessageAt = conversation.last_message_at ?? conversation.created_at;
                  const isUnread = !lastSeen || new Date(lastSeen).getTime() < new Date(lastMessageAt).getTime();

                  return (
                    <button
                      key={conversation.id}
                      type="button"
                      className={`messages-studio-thread ${convId === conversation.id ? "is-active" : ""}`}
                      onClick={() => void chargerMessages(conversation.id)}
                    >
                      <div className="messages-studio-thread-avatar">
                        {(conversation.participant_names || "C").slice(0, 1).toUpperCase()}
                      </div>
                      <div className="messages-studio-thread-copy">
                        <div className="messages-studio-thread-line">
                          <strong>{conversation.participant_names || "Conversation"}</strong>
                          <span>{new Date(lastMessageAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span>
                        </div>
                        <p>{conversation.last_message || "Open the thread to continue."}</p>
                      </div>
                      {isUnread ? <span className="messages-studio-thread-badge" /> : null}
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          <main className="messages-studio-conversation">
            <div className="messages-studio-chathead">
              <div className="messages-studio-chathead-main">
                <div className="messages-studio-chathead-avatar">{activeContactName.slice(0, 1).toUpperCase()}</div>
                <div>
                  <strong>{activeContactName}</strong>
                  <span>{convId ? "Conversation active" : "Select a thread or create a new one"}</span>
                </div>
              </div>

              {convId ? (
                <button type="button" className="messages-studio-ghost" onClick={() => marquerConversationCommeNonLue(convId)}>
                  Mark unread
                </button>
              ) : null}
            </div>

            <div className="messages-studio-messages">
              {messages.length === 0 ? (
                <div className="messages-studio-empty-chat">
                  <strong>No message loaded yet</strong>
                  <p>Choose a conversation from the left, or start a new one from the contact panel.</p>
                </div>
              ) : (
                messages.map((item) => {
                  const mine = utilisateur?.id_utilisateur === item.id_utilisateur;

                  return (
                    <div key={item.id} className={`messages-studio-bubble-row ${mine ? "is-mine" : ""}`}>
                      {!mine ? <div className="messages-studio-bubble-avatar">{(activeContactName || "C").slice(0, 1).toUpperCase()}</div> : null}
                      <div className={`messages-studio-bubble ${mine ? "is-mine" : ""}`}>
                        <p>{item.contenu}</p>
                        <span>{new Date(item.created_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="messages-studio-composer">
              <input
                className="messages-studio-composer-input"
                placeholder={convId ? "Type your message here..." : "Choose or create a conversation first"}
                value={replyDraft}
                onChange={(e) => setReplyDraft(e.target.value)}
                disabled={!convId}
              />
              <button type="button" className="messages-studio-send" onClick={envoyerMessage} disabled={!convId || !replyDraft.trim()}>
                Send
              </button>
            </div>
          </main>

          <aside className="messages-studio-profile">
            <div className="messages-studio-contact-card messages-studio-contact-card-compact">
              <div className="messages-studio-contact-inline">
                <div className="messages-studio-contact-inline-avatar">
                  {userPhotoUrl ? (
                    <img src={userPhotoUrl} alt={utilisateur?.nom || "User"} className="messages-studio-contact-inline-image" />
                  ) : (
                    <span>{activeContactName.slice(0, 1).toUpperCase()}</span>
                  )}
                </div>
                <div className="messages-studio-contact-panel">
                  <strong>{selectedProfile?.nom || activeContactName}</strong>
                  <span>{selectedProfile?.role === "admin" ? "Admin support" : selectedProfile?.role === "entreprise" ? "Registered company" : "Messaging space"}</span>
                  <p>
                    {selectedProfile?.email
                      ? selectedProfile.email
                      : "Choose a contact to see a concise profile summary here."}
                  </p>
                </div>
              </div>
            </div>

            <div className="messages-studio-quickbox">
              <div className="messages-studio-panel-head">
                <div>
                  <h3>New conversation</h3>
                  <p>
                    {isCandidate
                      ? "Contact an admin or a company without leaving this page."
                      : "Create a new conversation from here."}
                  </p>
                </div>
              </div>

              {selectedRecipient ? (
                <div className="messages-studio-selected">
                  <strong>{selectedRecipient.nom}</strong>
                  <span>{selectedRecipient.role === "admin" ? "Admin" : "Entreprise"} • {selectedRecipient.email}</span>
                </div>
              ) : null}

              <textarea
                className="messages-studio-first-message"
                value={newConversationMessage}
                onChange={(e) => setNewConversationMessage(e.target.value)}
                placeholder="Write a first message..."
              />

              <button type="button" className="messages-studio-primary" onClick={creerConversation}>
                Start conversation
              </button>
            </div>

            <div className="messages-studio-quickbox">
              <div className="messages-studio-panel-head">
                <div>
                  <h3>Workspace summary</h3>
                  <p>Compact indicators to keep the page professional and easy to scan.</p>
                </div>
              </div>

              <div className="messages-studio-note-grid">
                <div>
                  <span>Unread</span>
                  <strong>{unreadConversations.length}</strong>
                </div>
                <div>
                  <span>Threads</span>
                  <strong>{conversations.length}</strong>
                </div>
                <div>
                  <span>Admins</span>
                  <strong>{adminContacts.length}</strong>
                </div>
                <div>
                  <span>Suggestions</span>
                  <strong>{recipientSuggestions.length}</strong>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
