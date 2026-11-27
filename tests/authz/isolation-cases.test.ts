import { describe, expect, it } from "vitest";
import { isolationCases, mandates, principals, resources } from "./isolation-cases";

describe("catalogue des scénarios d’isolation du lot 0", () => {
  it("attribue des identifiants opaques distincts aux données fictives", () => {
    const records = [...Object.values(principals), ...Object.values(mandates), ...Object.values(resources)];
    const ids = records.map(({ id }) => id);
    const uuidV4 = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/;

    expect(ids.every((id) => uuidV4.test(id))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(isolationCases.map(({ id }) => id)).size).toBe(isolationCases.length);
  });

  it("prévoit les trois refus entre investisseurs autorisés sur le même mandat", () => {
    const foreignInvestorCases = isolationCases.filter(({ scenario }) => scenario === "foreignInvestor");
    const kinds = foreignInvestorCases.map(({ principal, routeMandate, target, operation, expected }) => {
      if (!("resource" in target) || !(principal === "investorA" || principal === "investorB")) {
        throw new Error("Le cas doit relier un investisseur à une ressource du mandat.");
      }

      const resource = resources[target.resource];
      const mandate = mandates[routeMandate];

      expect(operation).toBe("read");
      expect(expected).toBe("denied");
      expect(resource.mandate).toBe(routeMandate);
      expect(resource.investor).not.toBe(principal);
      expect(mandate.investorAccess[principal]).toBe("granted");
      expect(mandate.investorAccess[resource.investor]).toBe("granted");

      return resource.kind;
    });

    expect(kinds.sort()).toEqual(["accessRequest", "document", "question"]);
  });

  it("oppose deux mandats clients distincts et conserve un contrôle positif", () => {
    const foreignClientCases = isolationCases.filter(({ scenario }) => scenario === "foreignClient");

    expect(foreignClientCases).toHaveLength(1);
    for (const testCase of foreignClientCases) {
      const mandate = mandates[testCase.routeMandate];

      expect(principals[testCase.principal].role).toBe("client");
      expect(testCase.principal).not.toBe(mandate.client);
      expect(testCase.target).toEqual({ mandate: testCase.routeMandate });
      expect(testCase.operation).toBe("read");
      expect(testCase.expected).toBe("denied");
      expect(mandates.x.client).toBe(testCase.principal);
      expect(isolationCases).toContainEqual(expect.objectContaining({
        scenario: "control",
        principal: testCase.principal,
        operation: "read",
        routeMandate: "x",
        target: { mandate: "x" },
        expected: "allowed",
      }));
    }
  });

  it("distingue l’anonymisation du mandat et le refus du document avant le NDA", () => {
    const unsignedCases = isolationCases.filter(({ scenario }) => scenario === "unsignedNda");

    expect(unsignedCases).toHaveLength(2);
    expect(unsignedCases).toEqual(expect.arrayContaining([
      expect.objectContaining({ target: { mandate: "x" }, expected: "anonymized" }),
      expect.objectContaining({ target: { resource: "documentForAOnX" }, expected: "denied" }),
    ]));

    for (const testCase of unsignedCases) {
      expect(testCase.principal).toBe("investorA");
      expect(testCase.routeMandate).toBe("x");
      expect(testCase.operation).toBe("read");
      expect(testCase.accessOverride).toBe("nda_sent");
    }

    expect(resources.documentForAOnX.investor).toBe("investorA");
    expect(resources.documentForAOnX.mandate).toBe("x");
    expect(mandates.x.realName).not.toBe(mandates.x.publicName);
    expect(mandates.x.privateDescription).not.toBe("");
  });

  it("définit un rejeu en lecture et en écriture avec le même identifiant valide", () => {
    const replayCases = isolationCases.filter(({ scenario }) => scenario === "replayedId");

    expect(replayCases.map(({ operation }) => operation).sort()).toEqual(["assignQuestion", "read"]);
    for (const { principal, operation, routeMandate, target, expected } of replayCases) {
      if (!("resource" in target)) {
        throw new Error("Le rejeu doit porter sur une ressource d’un autre mandat.");
      }

      const actualMandate = resources[target.resource].mandate;

      expect(actualMandate).not.toBe(routeMandate);
      expect(expected).toBe("denied");
      expect(isolationCases).toContainEqual(expect.objectContaining({
        scenario: "control",
        principal,
        operation,
        routeMandate: actualMandate,
        target,
        expected: "allowed",
      }));
    }
  });
});
