import { GRAPHQL_URL } from "./url.js";
import { getToken } from "./auth.js";

export const USER_QUERY =`
{
  user{
    id
    login
    auditRatio
  }
}`;

export const RESULT_QUERY=`
{
  result(
    where: { grade: { _is_null: false } }
    order_by: { createdAt: desc }
    limit: 5
  ) {
    grade
    object {
      name
    }
  }
}`;

export const XP_QUERY =`
{
  transaction(where: {type:{_eq:"xp"}}, order_by:{createdAt:asc}) {
    amount
    path
    createdAt
  }
}`;

export async function graphqlRequest(query) {
    const res= await fetch(GRAPHQL_URL,{
        method: "POST",
        headers: {
            Authorization: `Bearer ${getToken()}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
        });
    
    if (!res.ok) {
        throw new Error(`Request failed (HTTP ${res.status}).`);
    }

    const json = await res.json();
    if (json.errors) {
        const error = new Error(json.errors[0].message);
        error.code = json.errors[0].extensions?.code;
        throw error;
    }
    return json.data;
}