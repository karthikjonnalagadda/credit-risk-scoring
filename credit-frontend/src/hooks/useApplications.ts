// Custom hook for applications
import React from "react";
import client from "../api/client";
import { ENDPOINTS } from "../api/endpoints";
import { useAuth } from "../contexts/AuthContext";

export default function useApplications({ mineOnly=false }: { mineOnly?: boolean }) {
  const [applications, setApplications] = React.useState<any[]>([]);
  const { user } = useAuth();

  const fetch = async () => {
    try {
      const resp = await client.get(ENDPOINTS.applications);
      let data = resp.data || [];
      // if mineOnly: filter by applicant's email or ID — backend currently stores applicant FK; for demo we filter client-side
      if (mineOnly && user) {
        data = data.filter((a:any) => a.applicant_email === user.email || a.applicant === null); // adjust based on your backend
      }
      setApplications(data);
    } catch (err) {
      console.error("Unable to fetch applications", err);
    }
  };

  React.useEffect(() => {
    fetch();
    const id = setInterval(fetch, 10000); // poll to fetch updated scores
    return () => clearInterval(id);
  }, []);

  return { applications, refresh: fetch };
}

