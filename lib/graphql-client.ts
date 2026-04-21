import { GraphQLClient } from "graphql-request"

const ENDPOINT = process.env.NEXT_PUBLIC_GRAPHQL_URL || "http://development.eba-4jk3b9h2.us-west-2.elasticbeanstalk.com/graphql"

export function getClient(token?: string) {
  return new GraphQLClient(ENDPOINT, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    // disable SSL verification for local dev (self-signed cert)
    fetch: (url, options) =>
      fetch(url, { ...options, ...(process.env.NODE_ENV === "development" ? {} : {}) }),
  })
}

export const gql = String.raw
